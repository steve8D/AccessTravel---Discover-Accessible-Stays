import { http, HttpResponse } from "msw";
import { Reservation } from "../../src/types";
const apiBase =  "http://localhost:8080"
export const handlers = [
  http.post(`${apiBase}/api/reservations`, async ({ request }) => {
    const params = (await request.clone().json()) as Reservation;
    return HttpResponse.json({
      success: true,
      data: {...params,
      _id: "res12345",
      status: "confirmed",
    }});
  }),
  http.get(`${apiBase}/api/hotels/search`, () => {
    return HttpResponse.json([]);
  }),
];
