import { http, HttpResponse } from "msw";
import { Reservation } from "../../src/types";

const apiBase = "http://localhost:8080";
export const handlers = [
  http.post(`${apiBase}/api/reservations`, async ({ request }) => {
    const params = (await request.clone().json()) as Reservation;
    return HttpResponse.json({
      success: true,
      data: { ...params, _id: "res12345", status: "confirmed" },
    });
  }),
  http.get(`${apiBase}/api/hotels/search`, () => {
    return HttpResponse.json([]);
  }),
  http.patch(`${apiBase}/api/users/:uid`, async ({ request }) => {
    const body = await request.clone().json();
    return HttpResponse.json({
      firstName: "Jane",
      lastName: "Doe",
      phone: body.phone,
      _id: "test-user-id-123",
      uid: "test-uid-123",
      email: "john.doe@example.com",
    });
  }),
  http.get(`${apiBase}/api/hotels/locations`, () => {
    return HttpResponse.json({
      data: [{ type: "city:", name: "Toronto" }],
    });
  }),
];
