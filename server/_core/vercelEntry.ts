import { attachErrorHandler, createApiApp } from "./app";

const app = createApiApp();
attachErrorHandler(app);

export default app;
