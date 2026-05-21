import { AzureOpenAI } from "openai";

const rawEndpoint = process.env.AZURE_OPENAI_ENDPOINT!;
const apiKey = process.env.AZURE_OPENAI_API_KEY!;
const apiVersion = process.env.AZURE_OPENAI_API_VERSION ?? "2025-01-01-preview";
const deployment = process.env.AZURE_OPENAI_DEPLOYMENT ?? "gpt-4o-mini";

if (!rawEndpoint || !apiKey) {
  throw new Error("Missing Azure OpenAI environment variables.");
}

// Strip path/query from endpoint — AzureOpenAI SDK needs the base URL only
const endpoint = rawEndpoint.replace(/\/openai\/.*$/, "");

export const openai = new AzureOpenAI({ endpoint, apiKey, apiVersion, deployment });

export const DEPLOYMENT = deployment;
