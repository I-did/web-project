import { createRouter, createWebHistory } from 'vue-router';
import { accessToken } from '@/shared/api/cabinet';

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: () => import('@/pages/HomePage.vue'),
    },
    {
      path: '/questionnaire',
      name: 'questionnaire',
      component: () => import('@/pages/QuestionnairePage.vue'),
    },
    { path: '/login', component: () => import('@/pages/LoginPage.vue') },
    { path: '/payment', component: () => import('@/pages/PaymentPage.vue') },
    { path: '/cabinet', meta: { requiresAuth: true }, component: () => import('@/pages/CabinetPage.vue') },
    { path: '/cabinet/nutrition', meta: { requiresAuth: true }, component: () => import('@/pages/NutritionPage.vue') },
    {
      path: '/cabinet/measurements',
      meta: { requiresAuth: true },
      component: () => import('@/pages/MeasurementsPage.vue'),
    },
    { path: '/cabinet/photos', meta: { requiresAuth: true }, component: () => import('@/pages/PhotosPage.vue') },
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: () => import('@/pages/NotFound.vue'),
    },
  ],
});
router.beforeEach((to) => {
  if ((to.meta.requiresAuth || to.path === '/questionnaire') && !accessToken.value) return '/login';
});
export default router;
