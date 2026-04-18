import { BedrockRuntimeClient, ConverseCommand } from "@aws-sdk/client-bedrock-runtime";
import { tools } from "./tools.js";

const client = new BedrockRuntimeClient({ region: "us-east-1" });
const MODEL_ID = "us.anthropic.claude-opus-4-1-20250805-v1:0";

async function runAgent(prompt) {
  const toolSpecs = tools.map(t => ({ toolSpec: t.toolSpec }));
  
  const response = await client.send(new ConverseCommand({
    modelId: MODEL_ID,
    messages: [{ role: "user", content: [{ text: prompt }] }],
    toolConfig: { tools: toolSpecs }
  }));

  const message = response.output.message;
  const toolCalls = message.content.filter(c => c.toolUse);
  console.log("LLM Message:", toolCalls);

  if (toolCalls.length > 0) {
    // LLM DECISION: It selected one or more tools
    const results = await Promise.all(toolCalls.map(async (call) => {
      const tool = tools.find(t => t.toolSpec.name === call.toolUse.name);
      console.log(`[Agent Decision]: Using tool "${tool.toolSpec.name}"`);
      
      const resultData = await tool.execute(call.toolUse.input);
      return {
        toolResult: {
          toolUseId: call.toolUse.toolUseId,
          content: [{ text: String(resultData) }]
        }
      };
    }));

    // Send the results back for the final answer
    const finalResult = await client.send(new ConverseCommand({
      modelId: MODEL_ID,
      messages: [
        { role: "user", content: [{ text: prompt }] },
        message, 
        { role: "user", content: results }
      ],
      toolConfig: { tools: toolSpecs }
    }));

    console.log("Final Answer:", finalResult.output.message.content[0].text);
  } else {
    console.log("Answer:", message.content[0].text);
  }
}

// TEST IT:
// Try "What's in my package.json?" -> It picks read_local_file
// Try "Is S3 working right now?" -> It picks get_aws_service_status
runAgent("Is the S3 service healthy right now?");