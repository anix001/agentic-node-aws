import fs from 'fs';

export const tools = [
  {
    toolSpec: {
      name: "read_local_file",
      description: "Use this to read code or text files from the local project directory.",
      inputSchema: {
        json: {
          type: "object",
          properties: { path: { type: "string" } },
          required: ["path"]
        }
      }
    },
    // The actual JS logic
    execute: async (args) => fs.readFileSync(args.path, 'utf8')
  },
  {
    toolSpec: {
      name: "get_aws_service_status",
      description: "Use this to check if an AWS service like S3 or Lambda is 'healthy' or 'down'.",
      inputSchema: {
        json: {
          type: "object",
          properties: { serviceName: { type: "string" } },
          required: ["serviceName"]
        }
      }
    },
    // Mock logic for demo purposes
    execute: async (args) => `The service ${args.serviceName} is currently OPERATIONAL in us-east-1.`
  }
];