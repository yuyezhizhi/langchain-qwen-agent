import { createRouter, createWebHistory } from 'vue-router';
import Home from '../views/Home.vue';
import Agent from '../views/Agent.vue';

export default createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', component: Home },
    { path: '/agent', component: Agent },
  ],
});
