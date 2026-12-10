/** 包装异步路由，统一交给 Express 错误处理 */
export const ah = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
