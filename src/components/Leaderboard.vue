<template>
  <v-container class="max-w-4xl mx-auto py-6">
    <v-card class="p-4">
      <h2 class="text-2xl font-semibold mb-4">Leaderboard</h2>
      <v-simple-table>
        <thead>
          <tr>
            <th>Placering</th>
            <th>Spiller</th>
            <th>Point</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(player, index) in sortedPlayers" :key="player.id">
            <td>{{ index + 1 }}</td>
            <td>{{ player.name }}</td>
            <td>{{ player.points || 0 }}</td>
          </tr>
        </tbody>
      </v-simple-table>
    </v-card>
  </v-container>
</template>

<script lang="ts">
import { defineComponent, computed, onMounted } from 'vue'
import { usePlayers } from '../stores/usePlayers'

export default defineComponent({
  setup() {
    const playersStore = usePlayers()

    onMounted(async () => {
      await playersStore.fetchPlayers()
      playersStore.subscribeRealtime()
    })

    const sortedPlayers = computed(() => {
      return [...playersStore.players].sort((a, b) => (b.points || 0) - (a.points || 0))
    })

    return {
      sortedPlayers
    }
  }
})
</script>
