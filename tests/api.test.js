const request = require("supertest");
const { app, resetMenuItems } = require("../server");

describe("Restaurant Menu API", () => {
  beforeEach(() => {
    resetMenuItems();
  });

  describe("GET /api/menu", () => {
    test("returns all menu items", async () => {
      const response = await request(app).get("/api/menu");

      expect(response.status).toBe(200);
      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body).toHaveLength(3);
    });
  });

  describe("GET /api/menu/:id", () => {
    test("returns one menu item when ID exists", async () => {
      const response = await request(app).get("/api/menu/1");

      expect(response.status).toBe(200);
      expect(response.body).toEqual(
        expect.objectContaining({
          id: 1,
          name: "Crispy Calamari"
        })
      );
    });

    test("returns 404 when ID does not exist", async () => {
      const response = await request(app).get("/api/menu/999");

      expect(response.status).toBe(404);
      expect(response.body).toEqual({ error: "Menu item not found" });
    });
  });

  describe("POST /api/menu", () => {
    test("creates a new menu item", async () => {
      const newMenuItem = {
        name: "Mango Smoothie",
        description: "Fresh mango smoothie blended with yogurt.",
        price: 6.25,
        category: "beverage",
        ingredients: ["mango", "yogurt", "ice"]
      };

      const response = await request(app).post("/api/menu").send(newMenuItem);

      expect(response.status).toBe(201);
      expect(response.body).toEqual(
        expect.objectContaining({
          id: 4,
          ...newMenuItem,
          available: true
        })
      );

      const allMenuItems = await request(app).get("/api/menu");
      expect(allMenuItems.body).toHaveLength(4);
    });

    test("returns 400 for invalid menu item payload", async () => {
      const invalidItem = {
        name: "AB",
        description: "Short",
        price: -3,
        category: "snack",
        ingredients: []
      };

      const response = await request(app).post("/api/menu").send(invalidItem);

      expect(response.status).toBe(400);
      expect(response.body).toEqual(
        expect.objectContaining({
          error: "Validation failed"
        })
      );
    });
  });

  describe("PUT /api/menu/:id", () => {
    test("updates an existing menu item", async () => {
      const updatedMenuItem = {
        name: "Pan Seared Salmon",
        description: "Fresh salmon seared and finished with herb butter.",
        price: 25.75,
        category: "entree",
        ingredients: ["salmon", "herb butter", "lemon"],
        available: false
      };

      const response = await request(app)
        .put("/api/menu/2")
        .send(updatedMenuItem);

      expect(response.status).toBe(200);
      expect(response.body).toEqual({
        id: 2,
        ...updatedMenuItem
      });
    });

    test("returns 404 when updating missing menu item", async () => {
      const response = await request(app).put("/api/menu/999").send({
        name: "Unknown Item",
        description: "This description is long enough.",
        price: 9.99,
        category: "appetizer",
        ingredients: ["ingredient"],
        available: false
      });

      expect(response.status).toBe(404);
      expect(response.body).toEqual({ error: "Menu item not found" });
    });

    test("returns 400 when update payload is invalid", async () => {
      const response = await request(app).put("/api/menu/1").send({
        name: "No",
        description: "Too short",
        price: 0,
        category: "invalid",
        ingredients: []
      });

      expect(response.status).toBe(400);
      expect(response.body).toEqual(
        expect.objectContaining({
          error: "Validation failed"
        })
      );
    });
  });

  describe("DELETE /api/menu/:id", () => {
    test("deletes an existing menu item", async () => {
      const response = await request(app).delete("/api/menu/2");

      expect(response.status).toBe(200);
      expect(response.body).toEqual({ message: "Menu item deleted successfully" });

      const allMenuItems = await request(app).get("/api/menu");
      expect(allMenuItems.body).toHaveLength(2);
    });

    test("returns 404 when deleting missing menu item", async () => {
      const response = await request(app).delete("/api/menu/999");

      expect(response.status).toBe(404);
      expect(response.body).toEqual({ error: "Menu item not found" });
    });
  });
});
