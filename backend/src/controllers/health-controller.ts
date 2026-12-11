import type { Request, Response } from 'express';

export function getHealth(request: Request, response: Response): void {
  void request;

  response.status(200).json({ status: 'ok' });
}
