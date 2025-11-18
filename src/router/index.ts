import { createRouter, createWebHistory } from 'vue-router'
import Leaderboard from '../components/Leaderboard.vue'
import PlayerCRUD from '../components/PlayerCRUD.vue'
import ChallengeTypeCRUD from '../components/ChallengeTypeCRUD.vue'
import StartChallenge from '../components/StartChallenge.vue'
import ResultEntry from '../components/ResultEntry.vue'
import MatchHistory from '../components/MatchHistory.vue'

const routes = [
  { path: '/', name: 'Dashboard', component: Leaderboard },
  { path: '/players', name: 'Players', component: PlayerCRUD },
  { path: '/challenges', name: 'Challenges', component: ChallengeTypeCRUD },
  { path: '/start', name: 'StartChallenge', component: StartChallenge },
  { path: '/results', name: 'Results', component: ResultEntry },
  { path: '/history', name: 'History', component: MatchHistory }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router
