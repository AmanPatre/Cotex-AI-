import axios from "axios";

export const deductCredits = async (userId, agent, cookie) => {
  const headers = { "x-user-id": userId };
  if (cookie) {
    headers.cookie = cookie;
  }

  const { data } = await axios.post(
    `${process.env.AUTH_SERVICE}/deduct-credits`,
    { agent },
    { headers },
  );

  return data;
};
