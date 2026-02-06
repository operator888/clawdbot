import { type Static, Type } from "@sinclair/typebox";

import { NonEmptyString } from "./primitives.js";

export const ModelChoiceSchema = Type.Object(
  {
    id: NonEmptyString,
    name: NonEmptyString,
    provider: NonEmptyString,
    contextWindow: Type.Optional(Type.Integer({ minimum: 1 })),
    reasoning: Type.Optional(Type.Boolean()),
  },
  { additionalProperties: false },
);
export type ModelChoice = Static<typeof ModelChoiceSchema>;

export const AgentSummarySchema = Type.Object(
  {
    id: NonEmptyString,
    name: Type.Optional(NonEmptyString),
    identity: Type.Optional(
      Type.Object(
        {
          name: Type.Optional(NonEmptyString),
          theme: Type.Optional(NonEmptyString),
          emoji: Type.Optional(NonEmptyString),
          avatar: Type.Optional(NonEmptyString),
          avatarUrl: Type.Optional(NonEmptyString),
        },
        { additionalProperties: false },
      ),
    ),
  },
  { additionalProperties: false },
);
export type AgentSummary = Static<typeof AgentSummarySchema>;

export const AgentsListParamsSchema = Type.Object({}, { additionalProperties: false });
export type AgentsListParams = Static<typeof AgentsListParamsSchema>;

export const AgentsListResultSchema = Type.Object(
  {
    defaultId: NonEmptyString,
    mainKey: NonEmptyString,
    scope: Type.Union([Type.Literal("per-sender"), Type.Literal("global")]),
    agents: Type.Array(AgentSummarySchema),
  },
  { additionalProperties: false },
);
export type AgentsListResult = Static<typeof AgentsListResultSchema>;

export const ModelsListParamsSchema = Type.Object({}, { additionalProperties: false });
export type ModelsListParams = Static<typeof ModelsListParamsSchema>;

export const ModelsListResultSchema = Type.Object(
  {
    models: Type.Array(ModelChoiceSchema),
  },
  { additionalProperties: false },
);
export type ModelsListResult = Static<typeof ModelsListResultSchema>;

export const SkillsStatusParamsSchema = Type.Object({}, { additionalProperties: false });
export type SkillsStatusParams = Static<typeof SkillsStatusParamsSchema>;

export const SkillsBinsParamsSchema = Type.Object({}, { additionalProperties: false });
export type SkillsBinsParams = Static<typeof SkillsBinsParamsSchema>;

export const SkillsBinsResultSchema = Type.Object(
  {
    bins: Type.Array(NonEmptyString),
  },
  { additionalProperties: false },
);
export type SkillsBinsResult = Static<typeof SkillsBinsResultSchema>;

export const SkillsInstallParamsSchema = Type.Object(
  {
    name: NonEmptyString,
    installId: NonEmptyString,
    timeoutMs: Type.Optional(Type.Integer({ minimum: 1000 })),
  },
  { additionalProperties: false },
);
export type SkillsInstallParams = Static<typeof SkillsInstallParamsSchema>;

export const SkillsUpdateParamsSchema = Type.Object(
  {
    skillKey: NonEmptyString,
    enabled: Type.Optional(Type.Boolean()),
    apiKey: Type.Optional(Type.String()),
    env: Type.Optional(Type.Record(NonEmptyString, Type.String())),
  },
  { additionalProperties: false },
);
export type SkillsUpdateParams = Static<typeof SkillsUpdateParamsSchema>;

export const MarketplaceAgentSchema = Type.Object(
  {
    id: NonEmptyString,
    name: NonEmptyString,
    description: NonEmptyString,
    emoji: NonEmptyString,
    category: NonEmptyString,
    price: Type.Optional(Type.String()),
    author: Type.Optional(Type.String()),
    rating: Type.Optional(Type.Number()),
    reviewsCount: Type.Optional(Type.Integer()),
    skills: Type.Optional(Type.Array(NonEmptyString)),
    featured: Type.Optional(Type.Boolean()),
    entitled: Type.Optional(Type.Boolean()),
  },
  { additionalProperties: false },
);
export type MarketplaceAgent = Static<typeof MarketplaceAgentSchema>;

export const MarketplaceListParamsSchema = Type.Object(
  {
    category: Type.Optional(Type.String()),
    featured: Type.Optional(Type.Boolean()),
  },
  { additionalProperties: false },
);
export type MarketplaceListParams = Static<typeof MarketplaceListParamsSchema>;

export const MarketplaceListResultSchema = Type.Object(
  {
    agents: Type.Array(MarketplaceAgentSchema),
  },
  { additionalProperties: false },
);
export type MarketplaceListResult = Static<typeof MarketplaceListResultSchema>;

export const AgentHireParamsSchema = Type.Object(
  {
    agentId: NonEmptyString,
  },
  { additionalProperties: false },
);
export type AgentHireParams = Static<typeof AgentHireParamsSchema>;
