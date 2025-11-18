<template>
  <v-container class="max-w-4xl mx-auto py-6">
    <v-card class="p-4">
      <h2 class="text-2xl font-semibold mb-4">Kamp Historik</h2>
      <v-simple-table>
        <thead>
          <tr>
            <th>Udfordring</th>
            <th>Spillere</th>
            <th>Vindere</th>
            <th>Tidspunkt</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="match in sortedMatches" :key="match.id">
            <td>{{ getChallengeTitle(match.challengeId) }}</td>
            <td>{{ getPlayerNames(match.playerIds).join(', ') }}</td>
            <td>{{ getPlayerNames(match.winners).join(', ') }}</td>
            <td>{{ new Date(match.timestamp).toLocaleString() }}</td>
          </tr>
        </tbody>
      </v-simple-table>
    </v-card>
  </v-container>
</template>

<script lang="ts">
import { defineComponent, onMounted, computed } from 'vue'
import { useMatches } from '../stores/useMatches'
import { usePlayers } from '../stores/usePlayers'
import { useChallenges } from '../stores/useChallenges'

export default defineComponent({
  setup() {
    const matchesStore = useMatches()
    const playersStore = usePlayers()
    const challengesStore = useChallenges()

    onMounted(async () => {
      await matchesStore.fetchMatches()
      matchesStore.subscribeRealtime()
      await playersStore.fetchPlayers()
      playersStore.subscribeRealtime()
      await challengesStore.fetchChallenges()
      challengesStore.subscribeRealtime()
    })

    const sortedMatches = computed(() => {
      return [...matchesStore.matches].sort((a, b) => b.timestamp - a.timestamp)
    })

    function getChallengeTitle(id: string) {
      const challenge = challengesStore.challenges.find(c => c.id === id)
      return challenge ? challenge.title : 'Ukendt'
    }

    function getPlayerNames(ids: string[]) {
      return ids.map(id => {
        const player = playersStore.players.find(p => p.id === id)
        return player ? player.name : 'Ukendt'
      })
    }

    return {
      sortedMatches,
      getChallengeTitle,
      getPlayerNames
    }
  }
})
</script>
