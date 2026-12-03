import { attachErrorHandler, createApiApp } from "../server/_core/app";

const app = createApiApp();
attachErrorHandler(app);

export default app;
