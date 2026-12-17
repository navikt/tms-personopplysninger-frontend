export const loginUrlFor = (url: URL, basePath: string) =>
    `${basePath.replace(/\/$/, "")}/oauth2/login?redirect=${url.pathname}${encodeURIComponent(url.search)}`;
