function normalizeColumns(definition) {
  return (definition.columns || []).map((column) =>
    typeof column === "string" ? { name: column, type: "TEXT" } : column
  );
}

function cloneSchema(schema) {
  return Object.fromEntries(
    Object.entries(schema || {}).map(([table, definition]) => [
      table,
      {
        ...definition,
        columns: normalizeColumns(definition).map((column) => ({ ...column })),
        rows: (definition.rows || []).map((row) => ({ ...row })),
        indexes: [...(definition.indexes || [])],
        views: { ...(definition.views || {}) },
      },
    ])
  );
}

function splitCsv(value) {
  return value.split(",").map((item) => item.trim()).filter(Boolean);
}

function getColumnName(column) {
  return typeof column === "string" ? column : column.name;
}

function getCell(row, key) {
  const cleanKey = key.trim();
  if (cleanKey.includes(".")) {
    return row[cleanKey] ?? row[cleanKey.split(".").pop()];
  }
  return row[cleanKey];
}

function prefixRow(table, row) {
  return {
    ...row,
    ...Object.fromEntries(Object.entries(row).map(([key, value]) => [`${table}.${key}`, value])),
  };
}

function coerce(value) {
  const trimmed = String(value).trim().replace(/^'|'$/g, "");
  if (/^-?\d+(\.\d+)?$/.test(trimmed)) return Number(trimmed);
  return trimmed;
}

function compareValue(actual, operator, expected) {
  const left = coerce(actual);
  const right = coerce(expected);
  if (operator === "=") return left === right;
  if (operator === "!=" || operator === "<>") return left !== right;
  if (operator === ">") return left > right;
  if (operator === "<") return left < right;
  if (operator === ">=") return left >= right;
  if (operator === "<=") return left <= right;
  return false;
}

function getRowsForTable(schema, tableName) {
  const table = schema[tableName];
  if (!table) throw new Error(`Unknown table or view: ${tableName}.`);
  if (table.viewQuery) return executeSelect(schema, table.viewQuery).rows;
  return table.rows.map((row) => prefixRow(tableName, row));
}

function applyWhere(schema, rows, whereClause) {
  if (!whereClause) return rows;
  const subquery = whereClause.match(/([\w.]+)\s*(=|>=|<=|>|<)\s*\((select[\s\S]+)\)$/i);
  if (subquery) {
    const [, column, operator, innerSql] = subquery;
    const innerResult = executeSelect(schema, innerSql);
    const firstValue = innerResult.rows[0]?.[innerResult.columns[0]];
    return rows.filter((row) => compareValue(getCell(row, column), operator, firstValue));
  }

  const match = whereClause.match(/([\w.]+)\s*(=|!=|<>|>=|<=|>|<)\s*('[^']+'|[\w.]+)/i);
  if (!match) throw new Error("Unsupported WHERE condition. Use column comparisons or a scalar subquery.");
  const [, column, operator, expected] = match;
  return rows.filter((row) => compareValue(getCell(row, column), operator, expected));
}

function applyOrder(rows, orderClause) {
  if (!orderClause) return rows;
  const [column, direction = "ASC"] = orderClause.trim().split(/\s+/);
  return [...rows].sort((a, b) => {
    const left = getCell(a, column);
    const right = getCell(b, column);
    const result = left > right ? 1 : left < right ? -1 : 0;
    return direction.toUpperCase() === "DESC" ? -result : result;
  });
}

function aggregateValue(rows, expression) {
  const match = expression.match(/(count|sum|avg|min|max)\((\*|[\w.]+)\)(?:\s+as\s+(\w+))?/i);
  if (!match) return null;
  const [, fn, rawColumn, alias] = match;
  const label = alias || `${fn.toLowerCase()}_${rawColumn.replace(".", "_")}`;
  const values = rawColumn === "*" ? rows : rows.map((row) => Number(getCell(row, rawColumn) || 0));
  let value = values.length;
  if (fn.toLowerCase() === "sum") value = values.reduce((sum, item) => sum + item, 0);
  if (fn.toLowerCase() === "avg") value = Number((values.reduce((sum, item) => sum + item, 0) / (values.length || 1)).toFixed(2));
  if (fn.toLowerCase() === "min") value = Math.min(...values);
  if (fn.toLowerCase() === "max") value = Math.max(...values);
  return { label, value };
}

function projectRows(rows, selectClause) {
  const expressions = splitCsv(selectClause);
  if (selectClause.trim() === "*") {
    const columns = rows.length ? Object.keys(rows[0]).filter((key) => !key.includes(".")) : [];
    return { columns, rows: rows.map((row) => Object.fromEntries(columns.map((column) => [column, row[column]]))) };
  }

  if (expressions.every((expression) => aggregateValue(rows, expression))) {
    const values = expressions.map((expression) => aggregateValue(rows, expression));
    return { columns: values.map((item) => item.label), rows: [Object.fromEntries(values.map((item) => [item.label, item.value]))] };
  }

  const columns = expressions.map((expression) => {
    const alias = expression.match(/\s+as\s+(\w+)$/i);
    const source = expression.replace(/\s+as\s+\w+$/i, "").trim();
    return { source, label: alias?.[1] || source.split(".").pop() };
  });
  return {
    columns: columns.map((column) => column.label),
    rows: rows.map((row) => Object.fromEntries(columns.map((column) => [column.label, getCell(row, column.source)]))),
  };
}

function joinRows(schema, fromTable, tail) {
  let rows = getRowsForTable(schema, fromTable);
  const joinRegex = /\s((?:inner|left)?\s*join)\s+(\w+)\s+on\s+([\w.]+)\s*=\s*([\w.]+)/gi;
  let match = joinRegex.exec(tail);

  while (match) {
    const joinType = match[1].trim().toLowerCase();
    const table = match[2];
    const leftKey = match[3];
    const rightKey = match[4];
    const rightRows = getRowsForTable(schema, table);
    const rightColumns = schema[table].columns.map(getColumnName);
    const nextRows = [];

    rows.forEach((leftRow) => {
      const matches = rightRows.filter((rightRow) => getCell(leftRow, leftKey) === getCell(rightRow, rightKey));
      if (matches.length) {
        matches.forEach((rightRow) => nextRows.push({ ...leftRow, ...rightRow }));
      } else if (joinType.startsWith("left")) {
        nextRows.push({
          ...leftRow,
          ...Object.fromEntries(rightColumns.map((column) => [`${table}.${column}`, null])),
        });
      }
    });

    rows = nextRows;
    match = joinRegex.exec(tail);
  }

  return rows;
}

function executeSelect(schema, sql) {
  const selectMatch = sql.trim().replace(/;$/, "").match(/^select\s+([\s\S]+?)\s+from\s+(\w+)([\s\S]*)$/i);
  if (!selectMatch) throw new Error("Only SELECT, INSERT, UPDATE, CREATE VIEW, CREATE INDEX, BEGIN, COMMIT, ROLLBACK and CALL are supported in this lab.");
  const [, selectClause, fromTable, tail] = selectMatch;
  let rows = /\sjoin\s/i.test(tail) ? joinRows(schema, fromTable, tail) : getRowsForTable(schema, fromTable);
  const whereClause = tail.match(/\swhere\s+(.+?)(?:\s+group\s+by|\s+order\s+by|\s+having|$)/i)?.[1];
  rows = applyWhere(schema, rows, whereClause);

  const groupByColumn = tail.match(/\sgroup\s+by\s+([\w.]+)/i)?.[1];
  if (groupByColumn) {
    const expressions = splitCsv(selectClause);
    const aggregateExpression = expressions.find((expression) => aggregateValue(rows, expression));
    const grouped = Object.values(rows.reduce((map, row) => {
      const key = getCell(row, groupByColumn);
      map[key] = map[key] || [];
      map[key].push(row);
      return map;
    }, {})).map((groupRows) => {
      const first = groupRows[0];
      const aggregate = aggregateExpression ? aggregateValue(groupRows, aggregateExpression) : null;
      return {
        [groupByColumn.split(".").pop()]: getCell(first, groupByColumn),
        ...(aggregate ? { [aggregate.label]: aggregate.value } : {}),
      };
    });
    const having = tail.match(/\shaving\s+(\w+)\s*(>=|<=|>|<|=)\s*(\d+)/i);
    const filtered = having ? grouped.filter((row) => compareValue(row[having[1]], having[2], having[3])) : grouped;
    return { columns: Object.keys(filtered[0] || {}), rows: filtered };
  }

  const orderClause = tail.match(/\sorder\s+by\s+(.+)$/i)?.[1];
  return projectRows(applyOrder(rows, orderClause), selectClause);
}

function assertConstraints(table, nextRow) {
  table.columns.forEach((column) => {
    if (column.notNull && (nextRow[column.name] === undefined || nextRow[column.name] === "")) {
      throw new Error(`NOT NULL constraint failed: ${column.name}`);
    }
    if (column.default && nextRow[column.name] === undefined) nextRow[column.name] = column.default;
    if (column.check === "age >= 17" && Number(nextRow[column.name]) < 17) throw new Error("CHECK constraint failed: age >= 17");
    if (column.check === "balance >= 0" && Number(nextRow[column.name]) < 0) throw new Error("CHECK constraint failed: balance >= 0");
  });
  (table.primaryKey || []).forEach((column) => {
    if (table.rows.some((row) => row[column] === nextRow[column])) throw new Error(`PRIMARY KEY constraint failed: ${column}`);
  });
  (table.unique || []).forEach((column) => {
    if (table.rows.some((row) => row[column] === nextRow[column])) throw new Error(`UNIQUE constraint failed: ${column}`);
  });
}

function executeInsert(schema, statement) {
  const match = statement.match(/^insert\s+into\s+(\w+)\s*\(([^)]+)\)\s*values\s*\(([^)]+)\)/i);
  if (!match) throw new Error("Use INSERT INTO table (columns) VALUES (values).");
  const [, tableName, rawColumns, rawValues] = match;
  const table = schema[tableName];
  if (!table) throw new Error(`Unknown table: ${tableName}.`);
  const columns = splitCsv(rawColumns);
  const values = splitCsv(rawValues).map(coerce);
  const nextRow = Object.fromEntries(columns.map((column, index) => [column, values[index]]));
  assertConstraints(table, nextRow);
  table.rows.push(nextRow);
  return { columns: ["status"], rows: [{ status: "1 row inserted" }] };
}

function executeUpdate(schema, statement) {
  const match = statement.match(/^update\s+(\w+)\s+set\s+(\w+)\s*=\s*(\w+)\s*([+-])\s*(\d+)\s+where\s+(\w+)\s*=\s*([\w']+)/i);
  if (!match) throw new Error("Use UPDATE table SET column = column +/- value WHERE column = value.");
  const [, tableName, target, source, operator, amount, whereColumn, whereValue] = match;
  const table = schema[tableName];
  if (!table) throw new Error(`Unknown table: ${tableName}.`);
  let count = 0;
  table.rows.forEach((row) => {
    if (row[whereColumn] === coerce(whereValue)) {
      row[target] = operator === "+" ? Number(row[source]) + Number(amount) : Number(row[source]) - Number(amount);
      assertConstraints({ ...table, rows: table.rows.filter((item) => item !== row) }, row);
      count += 1;
    }
  });
  return { columns: ["status"], rows: [{ status: `${count} row(s) updated` }] };
}

export function createSqlSession(schema) {
  return { tables: cloneSchema(schema), transactionBackup: null, transactionStatus: "Idle", metrics: [] };
}

export function executeSql(session, query) {
  const startedAt = performance.now();
  const statements = query.split(";").map((item) => item.trim()).filter(Boolean);
  let result = { columns: ["status"], rows: [{ status: "No statement executed" }] };

  statements.forEach((statement) => {
    if (/^begin$/i.test(statement)) {
      session.transactionBackup = cloneSchema(session.tables);
      session.transactionStatus = "Open";
      result = { columns: ["status"], rows: [{ status: "Transaction started" }] };
    } else if (/^commit$/i.test(statement)) {
      session.transactionBackup = null;
      session.transactionStatus = "Committed";
      result = { columns: ["status"], rows: [{ status: "Transaction committed" }] };
    } else if (/^rollback$/i.test(statement)) {
      if (session.transactionBackup) session.tables = cloneSchema(session.transactionBackup);
      session.transactionBackup = null;
      session.transactionStatus = "Rolled back";
      result = { columns: ["status"], rows: [{ status: "Transaction rolled back" }] };
    } else if (/^create\s+view/i.test(statement)) {
      const match = statement.match(/^create\s+view\s+(\w+)\s+as\s+(select[\s\S]+)/i);
      if (!match) throw new Error("Use CREATE VIEW view_name AS SELECT ...");
      session.tables[match[1]] = { columns: [], rows: [], viewQuery: match[2], indexes: [] };
      result = { columns: ["status"], rows: [{ status: `View ${match[1]} created` }] };
    } else if (/^create\s+index/i.test(statement)) {
      const match = statement.match(/^create\s+index\s+(\w+)\s+on\s+(\w+)\((\w+)\)/i);
      if (!match) throw new Error("Use CREATE INDEX index_name ON table(column).");
      session.tables[match[2]].indexes = [...new Set([...(session.tables[match[2]].indexes || []), match[1]])];
      result = { columns: ["status"], rows: [{ status: `Index ${match[1]} created` }] };
    } else if (/^insert/i.test(statement)) {
      result = executeInsert(session.tables, statement);
    } else if (/^update/i.test(statement)) {
      result = executeUpdate(session.tables, statement);
    } else if (/^call\s+calculate_gross_pay/i.test(statement)) {
      const id = Number(statement.match(/\((\d+)\)/)?.[1] || 0);
      const employee = session.tables.employees?.rows.find((row) => row.id === id);
      if (!employee) throw new Error("Procedure input did not match an employee.");
      result = { columns: ["name", "base_salary", "bonus", "gross_pay"], rows: [{ ...employee, gross_pay: employee.base_salary + employee.bonus }] };
    } else {
      result = executeSelect(session.tables, statement);
    }
  });

  const normalized = query.toLowerCase();
  const indexed = Object.entries(session.tables).some(([, table]) => (table.indexes || []).some((index) => normalized.includes(index.toLowerCase()) || normalized.includes("where")));
  const rowsExamined = Object.values(session.tables).reduce((sum, table) => sum + (table.rows?.length || 0), 0);
  return {
    ...result,
    executionTimeMs: Number((performance.now() - startedAt).toFixed(2)),
    status: "Success",
    rowCount: result.rows.length,
    metrics: {
      rowsExamined: indexed ? Math.max(result.rows.length, 1) : rowsExamined,
      indexUsed: indexed ? "Yes" : "No",
      transactionStatus: session.transactionStatus,
    },
  };
}

export function evaluateSqlResult(result, config, query) {
  const errors = [];
  const normalizedQuery = query.toLowerCase();
  config.validation?.mustInclude?.forEach((token) => {
    if (!normalizedQuery.includes(token)) errors.push(`Query must include ${token.toUpperCase()}.`);
  });
  if (config.expectedResult?.rows !== undefined && result.rows.length !== config.expectedResult.rows) {
    errors.push(`Expected ${config.expectedResult.rows} rows, got ${result.rows.length}.`);
  }
  config.expectedResult?.columns?.forEach((column) => {
    if (!result.columns.includes(column)) errors.push(`Expected output column ${column}.`);
  });
  return { passed: errors.length === 0, errors };
}
