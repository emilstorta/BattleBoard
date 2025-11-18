<template>
  <v-container class="max-w-4xl mx-auto py-6">
    <v-card class="p-4">
      <h2 class="text-2xl font-semibold mb-4">Registrer Resultater</h2>
      <v-select
        v-model="selectedMatchId"
        :items="matchOptions"
        item-title="label"
        item-value="id"
        label="Vælg aktiv udfordring"
        required
      ></v-select>
      <div v-if="selectedMatch" class="mt-4">
        <h3 class="text-xl font-semibold mb-2">Spillere i udfordringen</h3>
        <v-checkbox
          v-for="player in matchPlayers"
          :key="player.id"
          v-model="selectedWinners"
          :label="player.name"
          :value="player.id"
          :disabled="selectedWinners.length >= maxWinners && !selectedWinners.includes(player.id)"
        ></v-checkbox>
        <v-btn color="primary" class="mt-4" @click="onSubmitResult">Gem Resultat</v-btn>
      </div>
    </v-card>
  </v-container>
</template>

<script lang="ts">
import { defineComponent, ref, computed, onMounted, watch } from 'vue'
import { useMatches } from '../stores/useMatches'
import { usePlayers } from '../stores/usePlayers'
import { useChallenges } from '../stores/useChallenges'

export default defineComponent({
  setup() {
    const matchesStore = useMatches()
    const playersStore = usePlayers()
    const challengesStore = useChallenges()

    const selectedMatchId = ref<string | null>(null)
    const selectedWinners = ref<string[]>([])

    onMounted(async () => {
      await matchesStore.fetchMatches()
      matchesStore.subscribeRealtime()
      await playersStore.fetchPlayers()
      playersStore.subscribeRealtime()
      await challengesStore.fetchChallenges()
      challengesStore.subscribeRealtime()
    })

    const matchOptions = computed(() => {
      return matchesStore.matches.map(m => {
        const challenge = challengesStore.challenges.find(c => c.id === m.challengeId)
        const label = challenge ? `${challenge.title} - ${new Date(m.timestamp).toLocaleString()}` : 'Udfordring'
        return { id: m.id, label }
      })
    })

    const selectedMatch = computed(() => {
      return matchesStore.matches.find(m => m.id === selectedMatchId.value) || null
    })

    const matchPlayers = computed(() => {
      if (!selectedMatch.value) return []
      return playersStore.players.filter(p => selectedMatch.value!.playerIds.includes(p.id))
    })

    const maxWinners = computed(() => {
      if (!selectedMatch.value) return 0
      const challenge = challengesStore.challenges.find(c => c.id === selectedMatch.value!.challengeId)
      return challenge ? challenge.teamSize : 0
    })

    watch(selectedMatchId, () => {
      selectedWinners.value = []
    })

    async function onSubmitResult() {
      if (!selectedMatch.value) return
      if (selectedWinners.value.length === 0) {
        alert('Vælg mindst en vinder')
        return
      }
      // Update match winners
      await matchesStore.updateMatch(selectedMatch.value.id, { winners: selectedWinners.value })

      // Update players points
      const challenge = challengesStore.challenges.find(c => c.id === selectedMatch.value!.challengeId)
      if (!challenge) return
      const points = challenge.points

      for (const winnerId of selectedWinners.value) {
        const player = playersStore.players.find(p => p.id === winnerId)
        if (player) {
          const newPoints = (player.points || 0) + points
          await playersStore.updatePlayer(winnerId, { points: newPoints })
        }
      }

      alert('Resultat gemt og point tildelt!')
      selectedMatchId.value = null
      selectedWinners.value = []
    }

    return {
      selectedMatchId,
      matchOptions,
      selectedMatch,
      matchPlayers,
      selectedWinners,
      maxWinners,
      onSubmitResult
    }
  }
})
</script>
