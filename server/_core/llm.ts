import Anthropic from "@anthropic-ai/sdk";
import { ENV } from "./env";

export type Role = "system" | "user" | "assistant" | "tool" | "function";

export type TextContent = {
  type: "text";
  text: string;
};

export type ImageContent = {
  type: "image_url";
  image_url: {
    url: string;
    detail?: "auto" | "low" | "high";
  };
};

export type FileContent = {
  type: "file_url";
  file_url: {
    url: string;
    mime_type?: "audio/mpeg" | "audio/wav" | "application/pdf" | "audio/mp4" | "video/mp4";
  };
};

export type MessageContent = string | TextContent | ImageContent | FileContent;

export type Message = {
  role: Role;
  content: MessageContent | MessageContent[];
  name?: string;
  tool_call_id?: string;
};

export type Tool = {
  type: "function";
  function: {
    name: string;
    description?: string;
    parameters?: Record<string, unknown>;
  };
};

export type ToolChoicePrimitive = "none" | "auto" | "required";
export type ToolChoiceByName = { name: string };
export type ToolChoiceExplicit = {
  type: "function";
  function: {
    name: string;
  };
};
export type ToolChoice =
  | ToolChoicePrimitive
  | ToolChoiceByName
  | ToolChoiceExplicit;

export type JsonSchema = {
  name: string;
  description?: string;
  schema?: Record<string, unknown>;
  strict?: boolean;
};

export type OutputSchema = {
  name: string;
  schema: Record<string, unknown>;
  strict?: boolean;
};

export type ResponseFormat =
  | { type: "text" }
  | { type: "json_object" }
  | { type: "json_schema"; json_schema: JsonSchema };

export type InvokeParams = {
  messages: Message[];
  tools?: Tool[];
  toolChoice?: ToolChoice;
  tool_choice?: ToolChoice;
  outputSchema?: OutputSchema;
  output_schema?: OutputSchema;
  responseFormat?: ResponseFormat;
  response_format?: ResponseFormat;
};

export type ToolCall = {
  id: string;
  type: "function";
  function: {
    name: string;
    arguments: string;
  };
};

export type InvokeResult = {
  content: string | null;
  tool_calls?: ToolCall[];
  finish_reason: string;
};

const DEFAULT_MODEL = "claude-sonnet-4-6";

const getClient = () => {
  if (!ENV.anthropicApiKey) {
    throw new Error("ANTHROPIC_API_KEY is not configured");
  }
  return new Anthropic({ apiKey: ENV.anthropicApiKey });
};

const toAnthropicContent = (
  content: MessageContent | MessageContent[]
): Anthropic.MessageParam["content"] => {
  const items = Array.isArray(content) ? content : [content];
  const parts: Anthropic.ContentBlockParam[] = [];

  for (const item of items) {
    if (typeof item === "string") {
      parts.push({ type: "text", text: item });
    } else if (item.type === "text") {
      parts.push({ type: "text", text: item.text });
    } else if (item.type === "image_url") {
      const url = item.image_url.url;
      if (url.startsWith("data:")) {
        const [meta, data] = url.split(",");
        const mediaType = meta.split(":")[1].split(";")[0] as
          | "image/jpeg"
          | "image/png"
          | "image/gif"
          | "image/webp";
        parts.push({
          type: "image",
          source: { type: "base64", media_type: mediaType, data },
        });
      } else {
        parts.push({
          type: "image",
          source: { type: "url", url },
        });
      }
    }
    // file_url not supported by Anthropic directly — skip
  }

  return parts.length === 1 && parts[0].type === "text"
    ? (parts[0] as Anthropic.TextBlockParam).text
    : parts;
};

export async function invokeLLM(params: InvokeParams): Promise<InvokeResult> {
  const client = getClient();

  const { messages, tools, outputSchema, output_schema } = params;

  const systemMessages = messages.filter((m) => m.role === "system");
  const otherMessages = messages.filter((m) => m.role !== "system");

  const systemText = systemMessages
    .map((m) => (typeof m.content === "string" ? m.content : JSON.stringify(m.content)))
    .join("\n\n");

  const anthropicMessages: Anthropic.MessageParam[] = otherMessages.map((m) => ({
    role: m.role as "user" | "assistant",
    content: toAnthropicContent(m.content),
  }));

  const schema = outputSchema || output_schema;

  const requestParams: Anthropic.MessageCreateParamsNonStreaming = {
    model: DEFAULT_MODEL,
    max_tokens: 8192,
    messages: anthropicMessages,
    ...(systemText ? { system: systemText } : {}),
  };

  if (tools && tools.length > 0) {
    requestParams.tools = tools.map((t) => ({
      name: t.function.name,
      description: t.function.description,
      input_schema: (t.function.parameters ?? {}) as Anthropic.Tool["input_schema"],
    }));
  }

  if (schema) {
    // Use structured output via tool_choice forcing a single tool
    const toolName = schema.name.replace(/\s+/g, "_");
    requestParams.tools = [
      {
        name: toolName,
        description: "Respond with structured JSON output",
        input_schema: schema.schema as Anthropic.Tool["input_schema"],
      },
    ];
    requestParams.tool_choice = { type: "tool", name: toolName };
  }

  const response = await client.messages.create(requestParams);

  const toolCalls: ToolCall[] = [];
  let textContent: string | null = null;

  for (const block of response.content) {
    if (block.type === "text") {
      textContent = block.text;
    } else if (block.type === "tool_use") {
      toolCalls.push({
        id: block.id,
        type: "function",
        function: {
          name: block.name,
          arguments: JSON.stringify(block.input),
        },
      });
    }
  }

  return {
    content: textContent,
    tool_calls: toolCalls.length > 0 ? toolCalls : undefined,
    finish_reason: response.stop_reason ?? "stop",
  };
}
