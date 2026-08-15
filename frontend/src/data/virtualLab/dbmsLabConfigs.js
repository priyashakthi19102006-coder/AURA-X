const videos = {
  select: "https://www.youtube.com/watch?v=HXV3zeQKqGY",
  where: "https://www.youtube.com/watch?v=9Pzj7Aj25lw",
  aggregate: "https://www.youtube.com/watch?v=0s_1IsROgDc",
  joins: "https://www.youtube.com/watch?v=9yeOJ0ZMUYw",
  subqueries: "https://www.youtube.com/watch?v=GpC0Xyi4z4Q",
  views: "https://www.youtube.com/watch?v=oxuRxtrO2Ag",
  normalization: "https://www.youtube.com/watch?v=GFQaEYEc8_8",
  er: "https://www.youtube.com/watch?v=QpdhBUYk7Kk",
  transactions: "https://www.youtube.com/watch?v=5ZjhNTM8XU8",
  indexing: "https://www.youtube.com/watch?v=HubezKbFL7E",
  constraints: "https://www.youtube.com/watch?v=YskvAZG-HcI",
  procedures: "https://www.youtube.com/watch?v=Jn3rbOGVE6A",
};

const schemas = {
  students: {
    students: {
      primaryKey: ["id"],
      columns: [
        { name: "id", type: "INTEGER", primaryKey: true },
        { name: "name", type: "TEXT" },
        { name: "department", type: "TEXT" },
        { name: "cgpa", type: "REAL" },
      ],
      indexes: ["idx_students_department"],
      rows: [
        { id: 1, name: "Ananya", department: "CSE", cgpa: 9.1 },
        { id: 2, name: "Ravi", department: "ECE", cgpa: 8.2 },
        { id: 3, name: "Meera", department: "CSE", cgpa: 8.7 },
        { id: 4, name: "Imran", department: "IT", cgpa: 7.9 },
        { id: 5, name: "Kavya", department: "AIML", cgpa: 9.4 },
        { id: 6, name: "Nikhil", department: "CSE", cgpa: 8.4 },
      ],
    },
  },
  departments: {
    departments: {
      primaryKey: ["id"],
      columns: [
        { name: "id", type: "INTEGER", primaryKey: true },
        { name: "department", type: "TEXT" },
        { name: "block", type: "TEXT" },
      ],
      rows: [
        { id: 10, department: "CSE", block: "A" },
        { id: 20, department: "ECE", block: "B" },
        { id: 30, department: "IT", block: "C" },
        { id: 40, department: "AIML", block: "A" },
      ],
    },
    students: {
      primaryKey: ["id"],
      foreignKeys: [{ column: "department", references: "departments.department" }],
      columns: [
        { name: "id", type: "INTEGER", primaryKey: true },
        { name: "name", type: "TEXT" },
        { name: "department", type: "TEXT", foreignKey: "departments.department" },
        { name: "cgpa", type: "REAL" },
      ],
      rows: [
        { id: 1, name: "Ananya", department: "CSE", cgpa: 9.1 },
        { id: 2, name: "Ravi", department: "ECE", cgpa: 8.2 },
        { id: 3, name: "Meera", department: "CSE", cgpa: 8.7 },
        { id: 4, name: "Imran", department: "IT", cgpa: 7.9 },
        { id: 5, name: "Kavya", department: "AIML", cgpa: 9.4 },
        { id: 6, name: "Nikhil", department: "CSE", cgpa: 8.4 },
      ],
    },
  },
  enrollments: {
    students: {
      primaryKey: ["id"],
      columns: [
        { name: "id", type: "INTEGER", primaryKey: true },
        { name: "name", type: "TEXT" },
        { name: "department", type: "TEXT" },
        { name: "cgpa", type: "REAL" },
      ],
      rows: [
        { id: 1, name: "Ananya", department: "CSE", cgpa: 9.1 },
        { id: 2, name: "Ravi", department: "ECE", cgpa: 8.2 },
        { id: 3, name: "Meera", department: "CSE", cgpa: 8.7 },
        { id: 4, name: "Imran", department: "IT", cgpa: 7.9 },
        { id: 5, name: "Kavya", department: "AIML", cgpa: 9.4 },
        { id: 6, name: "Dev", department: "MECH", cgpa: 7.5 },
      ],
    },
    courses: {
      primaryKey: ["id"],
      columns: [
        { name: "id", type: "INTEGER", primaryKey: true },
        { name: "course_name", type: "TEXT" },
        { name: "credits", type: "INTEGER" },
      ],
      rows: [
        { id: 101, course_name: "Database Systems", credits: 4 },
        { id: 102, course_name: "Computer Networks", credits: 3 },
        { id: 103, course_name: "Machine Learning", credits: 4 },
      ],
    },
    enrollments: {
      primaryKey: ["student_id", "course_id"],
      foreignKeys: [
        { column: "student_id", references: "students.id" },
        { column: "course_id", references: "courses.id" },
      ],
      columns: [
        { name: "student_id", type: "INTEGER", primaryKey: true, foreignKey: "students.id" },
        { name: "course_id", type: "INTEGER", primaryKey: true, foreignKey: "courses.id" },
        { name: "grade", type: "TEXT" },
      ],
      indexes: ["idx_enrollments_student_id", "idx_enrollments_course_id"],
      rows: [
        { student_id: 1, course_id: 101, grade: "A" },
        { student_id: 1, course_id: 103, grade: "A" },
        { student_id: 2, course_id: 102, grade: "B" },
        { student_id: 3, course_id: 101, grade: "A" },
        { student_id: 4, course_id: 102, grade: "B" },
        { student_id: 5, course_id: 103, grade: "A" },
      ],
    },
  },
  employees: {
    employees: {
      primaryKey: ["id"],
      foreignKeys: [{ column: "department_id", references: "departments.id" }],
      columns: [
        { name: "id", type: "INTEGER", primaryKey: true },
        { name: "name", type: "TEXT" },
        { name: "department_id", type: "INTEGER", foreignKey: "departments.id" },
        { name: "salary", type: "INTEGER" },
      ],
      indexes: ["idx_employees_department_id"],
      rows: [
        { id: 1, name: "Priya", department_id: 1, salary: 92000 },
        { id: 2, name: "Arun", department_id: 1, salary: 78000 },
        { id: 3, name: "Fatima", department_id: 2, salary: 86000 },
        { id: 4, name: "Kabir", department_id: 3, salary: 71000 },
      ],
    },
    departments: {
      primaryKey: ["id"],
      columns: [
        { name: "id", type: "INTEGER", primaryKey: true },
        { name: "department_name", type: "TEXT" },
      ],
      rows: [
        { id: 1, department_name: "Engineering" },
        { id: 2, department_name: "Analytics" },
        { id: 3, department_name: "HR" },
      ],
    },
  },
  accounts: {
    accounts: {
      primaryKey: ["id"],
      columns: [
        { name: "id", type: "INTEGER", primaryKey: true },
        { name: "holder", type: "TEXT" },
        { name: "balance", type: "INTEGER", check: "balance >= 0" },
      ],
      rows: [
        { id: 1, holder: "Account A", balance: 5000 },
        { id: 2, holder: "Account B", balance: 3000 },
      ],
    },
    ledger: {
      columns: [
        { name: "entry_id", type: "INTEGER", primaryKey: true },
        { name: "account_id", type: "INTEGER", foreignKey: "accounts.id" },
        { name: "amount", type: "INTEGER" },
      ],
      rows: [],
    },
  },
  registration: {
    students: {
      primaryKey: ["id"],
      unique: ["email"],
      columns: [
        { name: "id", type: "INTEGER", primaryKey: true },
        { name: "name", type: "TEXT", notNull: true },
        { name: "email", type: "TEXT", unique: true, notNull: true },
        { name: "age", type: "INTEGER", check: "age >= 17" },
        { name: "status", type: "TEXT", default: "ACTIVE" },
      ],
      rows: [
        { id: 1, name: "Ananya", email: "ananya@aurax.edu", age: 20, status: "ACTIVE" },
      ],
    },
  },
  payroll: {
    employees: {
      primaryKey: ["id"],
      columns: [
        { name: "id", type: "INTEGER", primaryKey: true },
        { name: "name", type: "TEXT" },
        { name: "base_salary", type: "INTEGER" },
        { name: "bonus", type: "INTEGER" },
      ],
      rows: [
        { id: 1, name: "Priya", base_salary: 80000, bonus: 12000 },
        { id: 2, name: "Arun", base_salary: 65000, bonus: 8000 },
      ],
    },
  },
};

const experiments = [
  ["sql-select-queries", "SQL SELECT Queries", "Beginner", "List all students.", "SELECT id, name, department, cgpa FROM students;", schemas.students, ["select", "from", "students"], ["id", "name", "department", "cgpa"], 6, videos.select],
  ["where-and-order-by", "WHERE and ORDER BY", "Beginner", "Find students with CGPA greater than 8 and sort by CGPA descending.", "SELECT name, cgpa FROM students WHERE cgpa > 8 ORDER BY cgpa DESC;", schemas.students, ["where", "order by"], ["name", "cgpa"], 5, videos.where],
  ["aggregate-functions", "Aggregate Functions", "Beginner", "Calculate COUNT, AVG, MIN and MAX CGPA for all students.", "SELECT COUNT(*) AS total, AVG(cgpa) AS average_cgpa, MIN(cgpa) AS lowest_cgpa, MAX(cgpa) AS highest_cgpa FROM students;", schemas.students, ["count", "avg", "min", "max"], ["total", "average_cgpa", "lowest_cgpa", "highest_cgpa"], 1, videos.aggregate],
  ["group-by-and-having", "GROUP BY and HAVING", "Beginner", "Show departments having at least two students.", "SELECT department, COUNT(*) AS total FROM students GROUP BY department HAVING total >= 2;", schemas.departments, ["group by", "having"], ["department", "total"], 1, videos.aggregate],
  ["sql-joins", "INNER JOIN", "Intermediate", "Display student name, course name and grade for enrolled students.", "SELECT students.name, courses.course_name, enrollments.grade FROM students INNER JOIN enrollments ON students.id = enrollments.student_id INNER JOIN courses ON enrollments.course_id = courses.id;", schemas.enrollments, ["join", "on"], ["name", "course_name", "grade"], 6, videos.joins],
  ["left-join", "LEFT JOIN", "Intermediate", "List every student and any enrolled course, including students without enrollments.", "SELECT students.name, courses.course_name FROM students LEFT JOIN enrollments ON students.id = enrollments.student_id LEFT JOIN courses ON enrollments.course_id = courses.id;", schemas.enrollments, ["left join"], ["name", "course_name"], 7, videos.joins],
  ["subqueries", "Subqueries", "Intermediate", "Find students whose CGPA is greater than the average CGPA.", "SELECT name, cgpa FROM students WHERE cgpa > (SELECT AVG(cgpa) FROM students);", schemas.students, ["select", "avg"], ["name", "cgpa"], 3, videos.subqueries],
  ["views", "Views", "Intermediate", "Create a top_students view, then query it.", "CREATE VIEW top_students AS SELECT name, cgpa FROM students WHERE cgpa >= 8.5;\nSELECT * FROM top_students;", schemas.students, ["create view", "select"], ["name", "cgpa"], 3, videos.views],
  ["primary-and-foreign-keys", "Primary and Foreign Keys", "Intermediate", "Inspect student-course relationships and test referential integrity.", "SELECT students.name, courses.course_name FROM students JOIN enrollments ON students.id = enrollments.student_id JOIN courses ON courses.id = enrollments.course_id;", schemas.enrollments, ["join"], ["name", "course_name"], 6, videos.constraints],
  ["database-normalization", "Database Normalization", "Intermediate", "Transform the unnormalized student-course sheet into 1NF, 2NF and 3NF relations.", "SELECT student_id, student_name, course_name, instructor FROM unnormalized_courses;", {
    unnormalized_courses: {
      columns: [
        { name: "student_id", type: "INTEGER" },
        { name: "student_name", type: "TEXT" },
        { name: "course_name", type: "TEXT" },
        { name: "instructor", type: "TEXT" },
      ],
      rows: [
        { student_id: 1, student_name: "Ananya", course_name: "DBMS, ML", instructor: "Dr Rao, Dr Khan" },
        { student_id: 2, student_name: "Ravi", course_name: "Networks", instructor: "Dr Sen" },
      ],
    },
  }, ["select"], ["student_id", "student_name", "course_name", "instructor"], 2, videos.normalization, "normalization"],
  ["er-diagram", "ER Diagram", "Advanced", "Build an ER model for Student, Course, Faculty and Department.", "SELECT entity, primary_key FROM er_requirements;", {
    er_requirements: {
      columns: [
        { name: "entity", type: "TEXT" },
        { name: "primary_key", type: "TEXT" },
      ],
      rows: [
        { entity: "Student", primary_key: "student_id" },
        { entity: "Course", primary_key: "course_id" },
        { entity: "Faculty", primary_key: "faculty_id" },
        { entity: "Department", primary_key: "department_id" },
      ],
    },
  }, ["select"], ["entity", "primary_key"], 4, videos.er, "er-diagram"],
  ["transactions", "Transactions", "Advanced", "Transfer 1000 from Account A to Account B using BEGIN, COMMIT or ROLLBACK.", "BEGIN;\nUPDATE accounts SET balance = balance - 1000 WHERE id = 1;\nUPDATE accounts SET balance = balance + 1000 WHERE id = 2;\nCOMMIT;\nSELECT * FROM accounts;", schemas.accounts, ["begin", "commit"], ["id", "holder", "balance"], 2, videos.transactions, "transaction"],
  ["indexing", "Indexing", "Advanced", "Create an index and compare query metrics for a department lookup.", "CREATE INDEX idx_students_department ON students(department);\nSELECT name, department FROM students WHERE department = 'CSE';", schemas.students, ["create index", "where"], ["name", "department"], 3, videos.indexing, "indexing"],
  ["constraints", "Constraints", "Advanced", "Test PRIMARY KEY, UNIQUE, NOT NULL, CHECK and DEFAULT constraints with INSERT statements.", "INSERT INTO students (id, name, email, age) VALUES (2, 'Meera', 'meera@aurax.edu', 19);\nSELECT * FROM students;", schemas.registration, ["insert", "select"], ["id", "name", "email", "age", "status"], 2, videos.constraints, "constraints"],
  ["stored-procedures", "Stored Procedures", "Advanced", "Run a safe stored-procedure simulation to calculate employee gross pay.", "CALL calculate_gross_pay(1);", schemas.payroll, ["call"], ["name", "base_salary", "bonus", "gross_pay"], 1, videos.procedures, "procedure"],
];

function question(title, correctAnswer, options, explanation) {
  return { question: title, correctAnswer, options, explanation };
}

function buildConfig([slug, title, difficulty, task, starterSql, schema, mustInclude, columns, rows, videoUrl, simulationType = "sql"]) {
  return {
    id: `dbms-${slug}`,
    slug,
    title,
    difficulty,
    duration: difficulty === "Advanced" ? "90 mins" : difficulty === "Intermediate" ? "60 mins" : "40 mins",
    objective: task,
    theory: `${title} focuses on practical DBMS behavior using an isolated SQLite-style training database. Students inspect schema metadata, run SQL or the selected simulator workflow, validate output, and document the result.`,
    learningOutcomes: [
      `Explain the DBMS concept behind ${title}.`,
      "Inspect tables, columns, keys, indexes and relationships.",
      "Execute practical work in an isolated lab session.",
      "Validate the result using output rather than memorized SQL text.",
    ],
    video: {
      type: "youtube",
      src: videoUrl,
      videoTitle: `${title} DBMS Tutorial`,
      videoUrl,
      videoType: "youtube",
      title: `${title} DBMS Tutorial`,
      duration: "8-20 mins",
      thumbnail: `https://img.youtube.com/vi/${videoUrl.split("v=")[1]?.split("&")[0] || ""}/hqdefault.jpg`,
      description: `A relevant DBMS lesson for ${title}.`,
    },
    videos: [{
      type: "youtube",
      src: videoUrl,
      videoTitle: `${title} DBMS Tutorial`,
      videoUrl,
      videoType: "youtube",
      title: `${title} DBMS Tutorial`,
      duration: "8-20 mins",
      thumbnail: `https://img.youtube.com/vi/${videoUrl.split("v=")[1]?.split("&")[0] || ""}/hqdefault.jpg`,
      description: `A relevant DBMS lesson for ${title}.`,
    }],
    schema,
    tables: Object.keys(schema),
    sampleData: schema,
    task,
    simulationType: "sql",
    simulationConfig: {
      adapter: "sql",
      simulationType,
      schema,
      task,
      starterSql,
      expectedResult: { columns, rows },
      validation: { mustInclude },
      challenge: {
        id: `dbms-${slug}`,
        problemStatement: task,
        expectedOutput: `${columns.join(", ")} with ${rows} row(s)`,
        difficulty,
        timeLimit: difficulty === "Advanced" ? 600 : 420,
        points: 100,
        visibleTests: [{ name: "Expected output shape", expectedRows: rows, expectedColumns: columns }],
      },
    },
    challenge: { id: `dbms-${slug}`, points: 100 },
    testConfig: { durationSeconds: 900, passingPercentage: 60, maxViolations: 3 },
    quiz: [
      question(`Which concept is practiced in ${title}?`, title, ["Frontend routing", "Password recovery", "Image compression"], "The quiz is experiment-specific."),
      question("What must validation compare?", "Actual query output", ["Only button clicks", "Only raw SQL text", "Browser localStorage"], "Output-based validation accepts equivalent SQL."),
      question("Where should student SQL run?", "An isolated experiment database", ["The production user database", "Browser cookies", "Authentication tables"], "The lab must not expose production data."),
    ],
    viva: [
      `Why is ${title} important in DBMS?`,
      `How did you validate the output for ${title}?`,
      "What error would you expect from an invalid SQL statement?",
      "How does the schema influence your solution?",
      "What would you document in the lab report?",
    ],
    reportRequirements: ["Objective", "Theory", "Schema", "Student SQL or workflow", "Output", "Validation result", "Conclusion"],
    certificateRequirements: ["Complete final test", "Score at least 60%", "No invalidating malpractice lock"],
    report: {
      title: `${title} DBMS Lab Report`,
      sections: ["Objective", "Theory", "Schema", "Task", "Query or workflow", "Output", "Score", "Conclusion"],
    },
  };
}

export const dbmsLabConfigs = Object.fromEntries(
  experiments.map((item) => [item[0], buildConfig(item)])
);

export function getDbmsConfig(slug) {
  return dbmsLabConfigs[slug] || null;
}
