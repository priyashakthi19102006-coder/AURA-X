import ledBlinkingRobotDiagram from "../../assets/virtualLab/wiring/led-blinking-robot.svg";
import servoMotorControlDiagram from "../../assets/virtualLab/wiring/servo-motor-control.svg";
import genericLabDiagram from "../../assets/virtualLab/wiring/generic-lab-placeholder.svg";
import { getDbmsConfig } from "./dbmsLabConfigs";
import { getSimulationConfig } from "./simulationConfigs";

const placeholderVideo = "placeholder://virtual-lab-video";

const departmentBlueprints = [
  {
    id: "robotics",
    aliases: [],
    title: "Robotics",
    icon: "RB",
    description: "Robotic sensing, actuation, navigation, control, and autonomy.",
    buttonColor: "bg-blue-600",
    equipment: ["Arduino or ROS workstation", "Sensors and actuators", "Motor driver", "Breadboard", "USB cable"],
    wiringApplicable: true,
    experiments: [
      "LED Blinking Robot", "Servo Motor Control", "Line Follower Robot", "Obstacle Avoidance Robot", "Bluetooth Controlled Robot",
      "Robotic Arm Pick and Place", "PID Motor Speed Control", "Ultrasonic Distance Mapping", "IMU Based Balance Bot", "ROS Publisher Subscriber Node",
      "ROS Navigation Stack", "SLAM Mapping Robot", "Computer Vision Object Tracking", "AI Vision Robot", "Swarm Robot Coordination"
    ],
  },
  {
    id: "artificial-intelligence",
    aliases: ["ai"],
    title: "Artificial Intelligence",
    icon: "AI",
    description: "Search, reasoning, planning, expert systems, and intelligent agents.",
    buttonColor: "bg-pink-600",
    equipment: ["Python environment", "Jupyter Notebook", "Sample datasets", "AI libraries", "Evaluation worksheet"],
    wiringApplicable: false,
    experiments: [
      "Breadth First Search Path Planning", "Depth First Search Maze Solver", "A Star Route Optimization", "Minimax Game Agent", "Alpha Beta Pruning",
      "Constraint Satisfaction Sudoku Solver", "Rule Based Expert System", "Fuzzy Logic Temperature Controller", "Bayesian Network Inference", "Knowledge Graph Querying",
      "Planning with STRIPS", "Reinforcement Learning Grid World", "Genetic Algorithm Scheduler", "Natural Language Intent Classifier", "Multi Agent Coordination"
    ],
  },
  {
    id: "iot",
    aliases: [],
    title: "IoT",
    icon: "IO",
    description: "Connected sensors, edge devices, gateways, dashboards, and cloud telemetry.",
    buttonColor: "bg-green-600",
    equipment: ["ESP32 or Raspberry Pi", "Sensors", "MQTT broker", "WiFi network", "Cloud dashboard"],
    wiringApplicable: true,
    experiments: [
      { title: "Temperature Monitoring", slug: "temperature-monitoring" }, "ESP32 WiFi Sensor Node", "MQTT Publish Subscribe", "Smart Light with LDR", "IoT Soil Moisture Monitor",
      "RFID Attendance System", "Smart Parking Slot Counter", "Ultrasonic Water Level Monitor", "Node RED Dashboard", "Raspberry Pi Camera Stream",
      "BLE Beacon Scanner", "LoRa Weather Station", "IoT Device Provisioning", "Edge Alert Rule Engine", "OTA Firmware Update"
    ],
  },
  {
    id: "dbms",
    aliases: [],
    title: "DBMS",
    icon: "DB",
    description: "Relational modeling, SQL, transactions, indexing, and database administration.",
    buttonColor: "bg-orange-600",
    equipment: ["SQL database", "ER modeling tool", "Sample schema", "Query console", "Backup storage"],
    wiringApplicable: false,
    experiments: [
      { title: "SQL SELECT Queries", slug: "sql-select-queries" },
      { title: "WHERE and ORDER BY", slug: "where-and-order-by" },
      { title: "Aggregate Functions", slug: "aggregate-functions" },
      { title: "GROUP BY and HAVING", slug: "group-by-and-having" },
      { title: "INNER JOIN", slug: "sql-joins" },
      { title: "LEFT JOIN", slug: "left-join" },
      { title: "Subqueries", slug: "subqueries" },
      { title: "Views", slug: "views" },
      { title: "Primary and Foreign Keys", slug: "primary-and-foreign-keys" },
      { title: "Database Normalization", slug: "database-normalization" },
      { title: "ER Diagram", slug: "er-diagram" },
      { title: "Transactions", slug: "transactions" },
      { title: "Indexing", slug: "indexing" },
      { title: "Constraints", slug: "constraints" },
      { title: "Stored Procedures", slug: "stored-procedures" }
    ],
  },
  {
    id: "computer-networks",
    aliases: ["networks"],
    title: "Computer Networks",
    icon: "NW",
    description: "Packet flow, routing, switching, subnetting, transport, and network security.",
    buttonColor: "bg-cyan-600",
    equipment: ["Packet Tracer or GNS3", "Virtual routers", "Switches", "Host PCs", "Wireshark"],
    wiringApplicable: true,
    experiments: [
      "LAN Topology Configuration", "IP Addressing and Subnetting", "Static Routing", "RIP Routing Protocol", "OSPF Single Area Routing",
      "VLAN Creation and Trunking", "Inter VLAN Routing", "DHCP Server Configuration", "DNS Resolution Trace", "TCP Three Way Handshake Capture",
      "UDP Client Server Test", "NAT and PAT Configuration", "Access Control Lists", "Wireless Network Security", "Network Troubleshooting with Wireshark"
    ],
  },
  {
    id: "operating-systems",
    aliases: [],
    title: "Operating Systems",
    icon: "OS",
    description: "Processes, scheduling, memory, filesystems, synchronization, and shell internals.",
    buttonColor: "bg-slate-600",
    equipment: ["Linux environment", "C compiler", "Terminal", "Process monitor", "Trace tools"],
    wiringApplicable: false,
    experiments: [
      "Process Creation with fork", "CPU Scheduling Algorithms", "Producer Consumer Semaphore", "Reader Writer Lock", "Dining Philosophers Problem",
      "Bankers Deadlock Avoidance", "Page Replacement Algorithms", "Virtual Memory Paging", "File System Operations", "Shell Command Interpreter",
      "Interprocess Communication Pipes", "Shared Memory IPC", "Thread Synchronization Mutex", "Disk Scheduling Algorithms", "Linux System Call Tracing"
    ],
  },
  {
    id: "data-structures",
    aliases: ["programming"],
    title: "Data Structures",
    icon: "DS",
    description: "Linear, tree, graph, hashing, and algorithmic data organization.",
    buttonColor: "bg-purple-600",
    equipment: ["Code editor", "Compiler or interpreter", "Debugger", "Test datasets", "Complexity worksheet"],
    wiringApplicable: false,
    experiments: [
      "Array Operations and Analysis", "Linked List Implementation", "Stack Using Array", "Queue Using Circular Buffer", "Infix to Postfix Conversion",
      "Binary Search Tree Operations", "AVL Tree Rotations", "Heap and Priority Queue", "Hash Table Collision Handling", "Graph BFS Traversal",
      "Graph DFS Traversal", "Dijkstra Shortest Path", "Minimum Spanning Tree", "Trie Prefix Search", "Sorting Algorithm Benchmark"
    ],
  },
  {
    id: "machine-learning",
    aliases: [],
    title: "Machine Learning",
    icon: "ML",
    description: "Supervised, unsupervised, model evaluation, feature engineering, and deployment.",
    buttonColor: "bg-emerald-600",
    equipment: ["Python environment", "Scikit-learn", "Dataset files", "Notebook", "Metrics dashboard"],
    wiringApplicable: false,
    experiments: [
      "Linear Regression Prediction", "Logistic Regression Classifier", "K Nearest Neighbors", "Decision Tree Classifier", "Random Forest Ensemble",
      "Support Vector Machine", "Naive Bayes Text Classifier", "K Means Clustering", "Principal Component Analysis", "Model Evaluation Metrics",
      "Feature Scaling Comparison", "Cross Validation Study", "Hyperparameter Grid Search", "Time Series Forecasting", "Model Serialization and Inference"
    ],
  },
  {
    id: "deep-learning",
    aliases: [],
    title: "Deep Learning",
    icon: "DL",
    description: "Neural networks, CNNs, RNNs, transformers, optimization, and model training.",
    buttonColor: "bg-fuchsia-600",
    equipment: ["Python environment", "PyTorch or TensorFlow", "GPU runtime", "Image or sequence dataset", "Training logs"],
    wiringApplicable: false,
    experiments: [
      "Perceptron Binary Classifier", "Multilayer Perceptron", "Backpropagation from Scratch", "CNN Image Classification", "Transfer Learning with ResNet",
      "Autoencoder Reconstruction", "RNN Sequence Prediction", "LSTM Sentiment Analysis", "Transformer Encoder Demo", "Attention Visualization",
      "GAN Image Generation", "Dropout Regularization Study", "Batch Normalization Experiment", "Learning Rate Scheduling", "Model Quantization"
    ],
  },
  {
    id: "cloud-computing",
    aliases: [],
    title: "Cloud Computing",
    icon: "CL",
    description: "Virtualization, storage, containers, serverless, orchestration, and cloud operations.",
    buttonColor: "bg-sky-600",
    equipment: ["Cloud sandbox", "Docker", "CLI tools", "Git repository", "Monitoring dashboard"],
    wiringApplicable: false,
    experiments: [
      "Virtual Machine Provisioning", "Object Storage Bucket Hosting", "Cloud Database Deployment", "Docker Container Build", "Container Registry Push",
      "Kubernetes Pod Deployment", "Service Load Balancing", "Serverless Function Trigger", "API Gateway Integration", "Infrastructure as Code Basics",
      "Cloud Monitoring Alerts", "IAM Role Policy Test", "Auto Scaling Group Demo", "CI CD Cloud Deployment", "Disaster Recovery Snapshot"
    ],
  },
  {
    id: "cyber-security",
    aliases: [],
    title: "Cyber Security",
    icon: "CS",
    description: "Secure systems, cryptography, scanning, hardening, incident analysis, and defense.",
    buttonColor: "bg-red-600",
    equipment: ["Isolated VM lab", "Kali or security tools", "Target VM", "Packet capture tool", "Report template"],
    wiringApplicable: false,
    experiments: [
      "Caesar Cipher Cryptanalysis", "AES Encryption Demo", "Hash Integrity Verification", "Password Strength Audit", "Network Port Scanning",
      "Packet Sniffing Analysis", "SQL Injection Prevention", "Cross Site Scripting Mitigation", "Firewall Rule Configuration", "Linux Hardening Checklist",
      "Vulnerability Scanning Report", "Log Analysis for Intrusion", "Phishing Email Detection", "Public Key Infrastructure", "Incident Response Timeline"
    ],
  },
  {
    id: "embedded-systems",
    aliases: [],
    title: "Embedded Systems",
    icon: "ES",
    description: "Microcontrollers, timers, interrupts, peripherals, RTOS, and embedded firmware.",
    buttonColor: "bg-lime-600",
    equipment: ["Microcontroller board", "Debugger", "Sensors", "Actuators", "Oscilloscope"],
    wiringApplicable: true,
    experiments: [
      "GPIO LED Control", "Button Interrupt Handling", "Timer PWM Generation", "ADC Sensor Reading", "UART Serial Communication",
      "SPI Sensor Interface", "I2C OLED Display", "EEPROM Data Logging", "Watchdog Timer Reset", "Low Power Sleep Mode",
      "RTOS Task Scheduling", "RTOS Queue Communication", "Bootloader Firmware Update", "Motor PWM Driver", "CAN Bus Message Exchange"
    ],
  },
  {
    id: "electronics",
    aliases: [],
    title: "Electronics",
    icon: "EL",
    description: "Analog, digital, power, signal conditioning, and measurement experiments.",
    buttonColor: "bg-amber-600",
    equipment: ["Breadboard", "Power supply", "Multimeter", "Oscilloscope", "Discrete components"],
    wiringApplicable: true,
    experiments: [
      "Ohms Law Verification", "Kirchhoff Voltage Law", "Kirchhoff Current Law", "RC Charging Curve", "RL Transient Response",
      "Diode V I Characteristics", "Zener Voltage Regulator", "BJT Common Emitter Amplifier", "Op Amp Inverting Amplifier", "Op Amp Comparator",
      "555 Timer Astable Circuit", "Logic Gates Verification", "Half Adder Circuit", "Full Adder Circuit", "DC Motor Driver Circuit"
    ],
  },
  {
    id: "computer-architecture",
    aliases: [],
    title: "Computer Architecture",
    icon: "CA",
    description: "Digital datapaths, CPU organization, memory hierarchy, pipelining, and instruction flow.",
    buttonColor: "bg-indigo-600",
    equipment: ["Digital logic simulator", "Assembly simulator", "Trace worksheet", "Timing diagram tool", "Reference ISA"],
    wiringApplicable: false,
    experiments: [
      "Binary Arithmetic ALU", "Half Adder Full Adder Design", "Multiplexer and Demultiplexer", "Flip Flop Timing Analysis", "Register File Simulation",
      "Instruction Cycle Demonstration", "Single Cycle CPU Datapath", "Pipelined CPU Hazards", "Cache Mapping Techniques", "Cache Hit Miss Analysis",
      "Memory Hierarchy Simulation", "Microprogrammed Control Unit", "Assembly Instruction Encoding", "Branch Prediction Demo", "Performance CPI Calculation"
    ],
  },
];

function slugify(value) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function getLevel(index) {
  if (index < 5) return "Beginner";
  if (index < 10) return "Intermediate";
  return "Advanced";
}

function getDuration(index) {
  if (index < 5) return `${30 + index * 5} mins`;
  if (index < 10) return `${55 + (index - 5) * 5} mins`;
  return `${85 + (index - 10) * 10} mins`;
}

function buildQuiz(title, departmentTitle, equipment, expectedOutput) {
  return [
    {
      question: `What is the main engineering focus of ${title}?`,
      correctAnswer: `Implement and validate ${title} in the ${departmentTitle} lab.`,
      options: [
        `Ignore the ${departmentTitle} workflow`,
        "Only copy observations without testing",
        "Skip validation and reporting",
      ],
      explanation: "The objective defines the intended practical outcome.",
    },
    {
      question: "Which item is part of the required setup?",
      correctAnswer: equipment[0],
      options: equipment.slice(1, 4),
      explanation: "The equipment list identifies the minimum setup for the experiment.",
    },
    {
      question: "What confirms a successful experiment?",
      correctAnswer: expectedOutput,
      options: [
        "No observations are recorded",
        "The procedure is stopped before validation",
        "The safety checklist is skipped",
      ],
      explanation: "The expected output is the result used to validate completion.",
    },
  ];
}

function inferSimulationType(department, id) {
  if (getSimulationConfig(id)) return "circuit";
  if (department.id === "dbms") return "sql";
  if (department.id === "iot") return "iot";
  if (department.id === "robotics") return "robotics";
  if (department.id === "data-structures") return "dsa";
  if (department.id === "operating-systems") return "os";
  if (department.id === "computer-networks") return "network";
  if (department.id === "machine-learning" || department.id === "deep-learning") return "ml";
  if (department.id === "artificial-intelligence") return "ai";
  if (department.id === "cyber-security") return "security";
  return "generic";
}

function buildSimulationConfig(department, id) {
  const circuitConfig = getSimulationConfig(id);
  if (circuitConfig) return circuitConfig;
  if (department.id === "dbms") return getDbmsConfig(id) || {
    adapter: "sql",
    status: "coming-soon",
  };
  return {
    adapter: inferSimulationType(department, id),
    status: "adapter-pending",
  };
}

function buildExperiment(department, experimentDefinition, index) {
  const title = typeof experimentDefinition === "string" ? experimentDefinition : experimentDefinition.title;
  const id = typeof experimentDefinition === "string"
    ? slugify(title)
    : experimentDefinition.slug || experimentDefinition.id || slugify(title);
  const level = getLevel(index);
  const expectedOutput = `${title} produces validated observations, measurements, or simulation results that match the stated ${department.title} objective.`;
  const simulationType = inferSimulationType(department, id);
  const simulationConfig = buildSimulationConfig(department, id);
  const dbmsConfig = department.id === "dbms" ? getDbmsConfig(id) : null;
  const isAvailable = simulationConfig?.status !== "adapter-pending" && simulationConfig?.status !== "coming-soon";
  const diagram = {
    src:
      id === "led-blinking-robot"
        ? ledBlinkingRobotDiagram
        : id === "servo-motor-control"
          ? servoMotorControlDiagram
          : genericLabDiagram,
    title: `${title} ${department.wiringApplicable ? "wiring" : "workflow"} diagram`,
    alt: `${title} placeholder diagram for the ${department.title} virtual lab.`,
    caption: department.wiringApplicable
      ? `Placeholder wiring diagram for ${title}; replace with the real circuit image when available.`
      : `Workflow diagram placeholder for ${title}; no physical wiring is required.`,
  };

  const experiment = {
    id,
    slug: id,
    title,
    description: `${title} practical workspace for the ${department.title} virtual lab.`,
    department: department.id,
    departmentTitle: department.title,
    duration: getDuration(index),
    level,
    difficulty: level,
    type: department.id,
    objective: `Implement and validate ${title} in the ${department.title} laboratory using a repeatable engineering workflow.`,
    theory: `${title} introduces core ${department.title} principles through design, configuration, execution, observation, and validation. Learners connect the underlying concept to measurable behavior, compare the observed result with expected output, and document limitations or sources of error.`,
    equipment: department.equipment,
    safetyPrecautions: [
      "Use only the approved virtual lab workspace or isolated hardware setup.",
      "Verify inputs, power levels, permissions, and dataset scope before execution.",
      "Do not connect unknown devices, run unsafe commands, or alter shared systems.",
      "Record observations carefully and stop the experiment if outputs become unstable.",
    ],
    procedure: [
      `Open the ${department.title} virtual lab workspace for ${title}.`,
      "Review the objective, theory, equipment list, and safety precautions.",
      "Configure the required tools, parameters, datasets, or circuit connections.",
      "Run the interactive simulation one step at a time and capture observations.",
      "Compare the observed result with the expected output and troubleshoot deviations.",
      "Complete the quiz, AI viva, lab report, and certificate workflow.",
    ],
    expectedOutput,
    simulation: {
      status: isAvailable ? "Available" : "Coming Soon",
      type: simulationType,
      mode: isAvailable ? "live" : "adapter-pending",
    },
    simulationType,
    simulationConfig,
    isAvailable,
    availability: isAvailable ? "available" : "coming-soon",
    wiringApplicable: department.wiringApplicable,
    wiringDiagram: department.wiringApplicable ? diagram : null,
    wiringDiagrams: department.wiringApplicable ? [diagram] : [],
    videos: [
      {
        type: "placeholder",
        src: placeholderVideo,
        title: `${title} video tutorial`,
        description: "Placeholder tutorial video. Replace with a real department-approved media asset when available.",
      },
    ],
    videoUrl: placeholderVideo,
    aiPracticalGuide: [
      `Ask the guide to explain the ${department.title} concept behind ${title}.`,
      "Request step-by-step troubleshooting when simulation output differs from expectation.",
      "Use the guide to convert observations into report-ready analysis.",
    ],
    aiAssistant: {
      enabled: true,
      starterPrompts: [
        `Explain ${title} in simple terms.`,
        "What mistakes should I avoid in this experiment?",
        "Help me interpret my observations.",
      ],
    },
    quiz: buildQuiz(title, department.title, department.equipment, expectedOutput),
    viva: [
      `What is the objective of ${title}?`,
      `Which ${department.title} principle is demonstrated in this experiment?`,
      "How would you troubleshoot an incorrect output?",
      "What safety precaution matters most here?",
      "How would you improve the experiment design?",
    ],
    labReport: {
      title: `${title} Lab Report`,
      sections: ["Aim", "Theory", "Equipment", "Procedure", "Observations", "Result", "Conclusion", "References"],
    },
    reportTemplate: {
      title: `${title} Lab Report`,
    },
    report: {
      title: `${title} Lab Report`,
      sections: ["Aim", "Theory", "Task", "Execution", "Result", "Score", "Conclusion"],
    },
    certificate: {
      title: `${title} Completion Certificate`,
      criteria: ["Watch tutorial", "Run simulation", "Pass quiz", "Complete viva", "Generate report"],
    },
    references: [
      `${department.title} laboratory manual`,
      "IEEE engineering documentation practices",
      "Manufacturer or tool documentation for the selected platform",
    ],
  };

  if (!dbmsConfig) {
    return experiment;
  }

  return {
    ...experiment,
    ...dbmsConfig,
    id,
    slug: id,
    title,
    department: department.id,
    departmentTitle: department.title,
    level,
    difficulty: dbmsConfig.difficulty || level,
    duration: dbmsConfig.duration || experiment.duration,
    type: department.id,
    simulation: {
      status: "Available",
      type: "sql",
      mode: "live",
    },
    simulationType: "sql",
    simulationConfig: dbmsConfig.simulationConfig,
    isAvailable: true,
    availability: "available",
    wiringApplicable: false,
    wiringDiagram: {
      type: "schema",
      title: `${title} schema relationship diagram`,
      caption: "Generated from the experiment-specific DBMS schema.",
    },
    wiringDiagrams: [],
    videoUrl: dbmsConfig.video?.src || experiment.videoUrl,
    expectedOutput: dbmsConfig.simulationConfig?.challenge?.expectedOutput || experiment.expectedOutput,
    labReport: {
      title: `${title} DBMS Lab Report`,
      sections: dbmsConfig.report?.sections || experiment.labReport.sections,
    },
    reportTemplate: {
      title: `${title} DBMS Lab Report`,
    },
    certificate: {
      title: `${title} Completion Certificate`,
      criteria: dbmsConfig.certificateRequirements,
    },
  };
}

function groupByLevel(experiments) {
  return experiments.reduce(
    (groups, experiment) => {
      groups[experiment.level.toLowerCase()].push(experiment);
      return groups;
    },
    { beginner: [], intermediate: [], advanced: [] }
  );
}

export const virtualLabDepartments = departmentBlueprints.map((department, index) => {
  const experiments = department.experiments.map((title, experimentIndex) =>
    buildExperiment(department, title, experimentIndex)
  );

  return {
    id: department.id,
    aliases: department.aliases,
    icon: department.icon,
    title: department.title,
    description: department.description,
    experiments: experiments.length,
    buttonColor: department.buttonColor,
    path: `/virtual-lab/${department.id}`,
    experimentGroups: groupByLevel(experiments),
    allExperiments: experiments,
    order: index + 1,
  };
});

export const virtualLabDepartmentMap = virtualLabDepartments.reduce((map, department) => {
  map[department.id] = department;
  department.aliases.forEach((alias) => {
    map[alias] = department;
  });
  return map;
}, {});

export const allVirtualLabExperiments = virtualLabDepartments.flatMap(
  (department) => department.allExperiments
);

export function getDepartment(departmentId) {
  return virtualLabDepartmentMap[departmentId] || null;
}

export function getExperimentGroups(departmentId) {
  return getDepartment(departmentId)?.experimentGroups || { beginner: [], intermediate: [], advanced: [] };
}

export function loadVirtualLabExperiment(departmentId, experimentId) {
  const department = getDepartment(departmentId);

  if (!department) {
    return null;
  }

  const experiment = department.allExperiments.find((item) => item.id === experimentId);
  return experiment ? { ...experiment, department: department.id, departmentTitle: department.title } : null;
}
