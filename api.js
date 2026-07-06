const API = "http://localhost:3000/api";

const DB = {
  async getProperties() {
    try {
      const r = await fetch(API + "/properties");
      if (r.ok) return await r.json();
    } catch {}
    return JSON.parse(localStorage.getItem("pre_properties") || "[]");
  },

  async saveProperties(list) {
    localStorage.setItem("pre_properties", JSON.stringify(list));
  },

  async addProperty(prop) {
    try {
      const r = await fetch(API + "/properties", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(prop)
      });
      if (r.ok) return await r.json();
    } catch {}
    const list = await this.getProperties();
    prop.id = Date.now();
    prop.createdAt = new Date().toISOString().split("T")[0];
    list.push(prop);
    await this.saveProperties(list);
    return prop;
  },

  async updateProperty(id, data) {
    try {
      const r = await fetch(API + "/properties/" + id, {
        method: "PUT", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      });
      if (r.ok) return await r.json();
    } catch {}
    const list = await this.getProperties();
    const idx = list.findIndex(p => p.id === id);
    if (idx === -1) return null;
    list[idx] = { ...list[idx], ...data };
    await this.saveProperties(list);
    return list[idx];
  },

  async deleteProperty(id) {
    try {
      const r = await fetch(API + "/properties/" + id, { method: "DELETE" });
      if (r.ok) return;
    } catch {}
    let list = await this.getProperties();
    list = list.filter(p => p.id !== id);
    await this.saveProperties(list);
  },

  getInquiries() {
    return JSON.parse(localStorage.getItem("pre_inquiries") || "[]");
  },

  saveInquiries(data) {
    localStorage.setItem("pre_inquiries", JSON.stringify(data));
  },

  addInquiry(inq) {
    const list = this.getInquiries();
    inq.id = Date.now();
    inq.status = "new";
    inq.createdAt = new Date().toISOString().split("T")[0];
    list.push(inq);
    this.saveInquiries(list);
    return inq;
  },

  updateInquiry(id, data) {
    const list = this.getInquiries();
    const idx = list.findIndex(i => i.id === id);
    if (idx === -1) return null;
    list[idx] = { ...list[idx], ...data };
    this.saveInquiries(list);
    return list[idx];
  },

  deleteInquiry(id) {
    let list = this.getInquiries();
    list = list.filter(i => i.id !== id);
    this.saveInquiries(list);
  },

  async getDashboardStats() {
    const properties = await this.getProperties();
    const inquiries = this.getInquiries();
    const users = Auth.getUsers();
    return {
      totalProperties: properties.length,
      activeListings: properties.filter(p => p.status === "active").length,
      totalInquiries: inquiries.length,
      newInquiries: inquiries.filter(i => i.status === "new").length,
      totalUsers: users.length,
      totalRevenue: properties.filter(p => p.status === "sold").reduce((sum, p) => sum + p.price, 0),
      soldCount: properties.filter(p => p.status === "sold").length,
      rentedCount: properties.filter(p => p.status === "rented").length,
    };
  },

  async getPropertyStatuses() {
    const properties = await this.getProperties();
    return {
      active: properties.filter(p => p.status === "active").length,
      pending: properties.filter(p => p.status === "pending").length,
      sold: properties.filter(p => p.status === "sold").length,
      rented: properties.filter(p => p.status === "rented").length,
    };
  }
};

(async function seed() {
  const stored = localStorage.getItem("pre_seed_version");
  if (stored === "2") return;
  localStorage.setItem("pre_seed_version", "2");
  try {
    const r = await fetch(API + "/properties");
    if (r.ok) return;
  } catch {}
})();
