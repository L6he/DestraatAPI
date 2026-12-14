// type Router = TypesConfig extends Record<"Router", infer T> ? T : _RouterClassic;
import { ref } from "vue";
import { createRouter, createWebHistory } from "vue-router";
import { useAuth } from "@/composables/useAuth";

import WadsView from "../views/WadsView.vue";
import RegisterView from "../views/RegisterView.vue";
import UsersView from "@/views/UsersView.vue";
import LoginView from "@/views/LoginView.vue";
import CategoriesView from "@/views/CategoriesView.vue";
// teiste vaadete impordid käivad siia ka
const router = createRouter({
  history: createWebHistory(),

  routes: [
    {
      path: "/",
      redirect: "/wads"
    },
    {
      path: "/wads",
      name: "wads",
      component: WadsView
    },
    {
      path: "/users",
      name: "users",
      component: UsersView,
      meta: { requiresAdmin: true }
    },
    {
        path: "/register",
        name: "register",
        component: RegisterView
    },
    {
        path: "/login",
        name: "login",
        component: LoginView
    },
    {
      path: "/categories",
      name: "categories",
      component: CategoriesView
  }
  ]
});

router.beforeEach((to) => {
  if (to.meta.requiresAdmin) {
    const { user, isAdmin } = useAuth();
    if (!user.value) {
      return { name: "login", query: { redirect: to.fullPath } };
    }
    if (!isAdmin.value) {
      return { name: "wads" };
    }
  }
});

export default router;