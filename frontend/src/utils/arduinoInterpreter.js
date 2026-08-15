const supportedCommandNames = [
  "pinMode",
  "digitalWrite",
  "digitalRead",
  "analogRead",
  "analogWrite",
  "delay",
  "Serial.begin",
  "Serial.print",
  "Serial.println",
  "servo.write",
];

function stripComments(code) {
  return code
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/\/\/.*$/gm, "");
}

function getLoopBody(code) {
  const match = code.match(/void\s+loop\s*\(\s*\)\s*\{([\s\S]*)\}\s*$/m);
  return match?.[1] || code;
}

function parseArguments(value) {
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean)
    .map((item) => item.replace(/^"|"$/g, ""));
}

export function parseArduinoCode(code, supportedCommands = supportedCommandNames) {
  const cleanCode = stripComments(code || "");
  const commandPattern = /(Serial\.(?:begin|print|println)|servo\.write|pinMode|digitalWrite|digitalRead|analogRead|analogWrite|delay)\s*\(([^)]*)\)\s*;/g;
  const commands = [];
  const unsupported = [];
  let match;

  while ((match = commandPattern.exec(cleanCode)) !== null) {
    const command = match[1];
    const args = parseArguments(match[2]);

    if (!supportedCommands.includes(command)) {
      unsupported.push(command);
      continue;
    }

    commands.push({ command, args });
  }

  const knownCalls = cleanCode.match(/[A-Za-z.]+\s*\([^)]*\)\s*;/g) || [];
  knownCalls.forEach((call) => {
    const name = call.split("(")[0].trim();
    if (!supportedCommandNames.includes(name) && !["void setup", "void loop"].includes(name)) {
      unsupported.push(name);
    }
  });

  return {
    setupCommands: commands,
    loopCommands: parseLoopCommands(getLoopBody(cleanCode), supportedCommands),
    unsupported: [...new Set(unsupported)],
  };
}

function parseLoopCommands(loopBody, supportedCommands) {
  const commandPattern = /(Serial\.(?:begin|print|println)|servo\.write|pinMode|digitalWrite|digitalRead|analogRead|analogWrite|delay)\s*\(([^)]*)\)\s*;/g;
  const commands = [];
  let match;

  while ((match = commandPattern.exec(loopBody)) !== null) {
    const command = match[1];
    if (supportedCommands.includes(command)) {
      commands.push({ command, args: parseArguments(match[2]) });
    }
  }

  return commands;
}

export function validateCodeBehavior(parsedCode, requiredBehavior = []) {
  const allCommands = [...parsedCode.setupCommands, ...parsedCode.loopCommands];
  const errors = [];

  requiredBehavior.forEach((requirement) => {
    const found = allCommands.some((item) => {
      if (item.command !== requirement.command) return false;
      if (requirement.pin !== undefined && Number(item.args[0]) !== requirement.pin) return false;
      if (requirement.mode && String(item.args[1]).toUpperCase() !== requirement.mode) return false;
      if (requirement.value && String(item.args[1]).toUpperCase() !== requirement.value) return false;
      return true;
    });

    if (!found) {
      const target = requirement.pin !== undefined ? ` on pin ${requirement.pin}` : "";
      errors.push(`Required code behavior missing: ${requirement.command}${target}.`);
    }
  });

  if (parsedCode.unsupported.length > 0) {
    errors.push(`Unsupported command: ${parsedCode.unsupported[0]}().`);
  }

  return errors;
}
