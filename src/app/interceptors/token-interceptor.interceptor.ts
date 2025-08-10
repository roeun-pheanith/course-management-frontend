import { HttpInterceptorFn } from '@angular/common/http';

export const tokenInterceptorInterceptor: HttpInterceptorFn = (req, next) => {
  let token = localStorage.getItem('token') || '';
  let tokenizerReq = req.clone({
    setHeaders: {
      Authorization: token,
    },
  });
  return next(tokenizerReq);
};
