export const getAudience = (name: string, namespace = "min-side") => `${process.env.NAIS_CLUSTER_NAME}:${namespace}:${name}`;
