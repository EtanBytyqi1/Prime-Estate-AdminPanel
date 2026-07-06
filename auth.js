const Auth = {
  users: [
    { id: 1, name: 'Admin User', email: 'admin@primeestate.com', password: 'admin123', role: 'admin', avatar: 'AU' },
    { id: 2, name: 'Sarah Agent', email: 'sarah@primeestate.com', password: 'agent123', role: 'agent', avatar: 'SA' },
  ],

  init() {
    let existing = JSON.parse(localStorage.getItem('pre_users') || '[]');
    for (let u of this.users) {
      let idx = existing.findIndex(e => e.email === u.email);
      if (idx >= 0) { existing[idx] = u; }
      else { existing.push(u); }
    }
    localStorage.setItem('pre_users', JSON.stringify(existing));
  },

  login(email, password) {
    const users = this.getUsers();
    const user = users.find(u => u.email === email && u.password === password);
    if (!user) return false;
    const session = { id: user.id, name: user.name, email: user.email, role: user.role, avatar: user.avatar };
    localStorage.setItem('pre_session', JSON.stringify(session));
    return true;
  },

  logout() {
    localStorage.removeItem('pre_session');
    window.location.href = 'index.html';
  },

  getUser() {
    const data = localStorage.getItem('pre_session');
    return data ? JSON.parse(data) : null;
  },

  isAuthenticated() {
    return !!this.getUser();
  },

  getUsers() {
    return JSON.parse(localStorage.getItem('pre_users') || '[]');
  },

  saveUsers(users) {
    localStorage.setItem('pre_users', JSON.stringify(users));
  },

  addUser(user) {
    const users = this.getUsers();
    user.id = Date.now();
    user.password = user.password || 'default123';
    users.push(user);
    this.saveUsers(users);
    return user;
  },

  updateUser(id, data) {
    let users = this.getUsers();
    const idx = users.findIndex(u => u.id === id);
    if (idx === -1) return false;
    users[idx] = { ...users[idx], ...data };
    this.saveUsers(users);
    return users[idx];
  },

  deleteUser(id) {
    let users = this.getUsers();
    users = users.filter(u => u.id !== id);
    this.saveUsers(users);
  },

  requireAuth() {
    if (!this.isAuthenticated()) {
      window.location.href = 'index.html';
    }
  },

  getAvatar(name) {
    return name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
  }
};

Auth.init();


