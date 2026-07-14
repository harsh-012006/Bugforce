export function asyncHandler(handler) {
  return function asyncRouteHandler(request, response, next) {
    Promise.resolve(handler(request, response, next)).catch(next);
  };
}