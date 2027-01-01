import proxy from "express-http-proxy";

const proxyWithHeader = (serviceUrl) => {
  return proxy(serviceUrl, {
    limit: "20mb",
    parseReqBody: false,
    proxyReqOptDecorator: (proxyReqOpts, srcReq) => {
      delete proxyReqOpts.headers["x-user-id"];
      if (srcReq.user) {
        proxyReqOpts.headers["x-user-id"] = srcReq.user.userId;
      }
      return proxyReqOpts;
    },
  });
};

export default proxyWithHeader;
