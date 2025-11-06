import type { NextApiRequest, NextApiResponse } from "next";

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  res.setHeader("Set-Cookie", "role=admin; Path=/; HttpOnly; SameSite=Lax");
  res.redirect("/");
}
