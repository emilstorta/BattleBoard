<template>
  <v-container class="max-w-4xl mx-auto py-6">
    <v-card class="p-4">
      <h2 class="text-2xl font-semibold mb-4">Start Udfordring</h2>
      <v-form @submit.prevent="onStartChallenge" ref="formRef">
        <v-select
          v-model="selectedChallengeId"
          :items="challengeOptions"
          label="Vælg udfordringstype"
          item-title="title"
          item-value="id"
          required
        ></v-select>
        <v-select
          v-model="selectedPlayerIds"
          :items="playerOptions"
          label="Vælg spillere"
          item-title="name"
          item-value="id"
          multiple
          required
          :rules="[playersSelectedRule]"
          class="mt-4"
        ></v-select>
        <v-btn type="submit" color="primary" class="mt-6">Start Udfordring</v-btn>
      </v-form>
    </v-card>
  </v-container>
</template>

<script lang="ts">
import { defineComponent, ref, computed, onMounted, watch } from 'vue'
import { usePlayers } from '../stores/usePlayers'
import { useChallenges } from '../stores/useChallenges'
import { useMatches } from '../stores/useMatches'

export default defineComponent({
  setup() {
    const playersStore = usePlayers()
    const challengesStore = useChallenges()
    const matchesStore = useMatches()

    const selectedChallengeId = ref<string | null>(null)
    const selectedPlayerIds = ref<string[]>([])
    const formRef = ref()

    onMounted(async () => {
      await playersStore.fetchPlayers()
      playersStore.subscribeRealtime()
      await challengesStore.fetchChallenges()
      challengesStore.subscribeRealtime()
    })

    const challengeOptions = computed(() => challengesStore.challenges)
    const playerOptions = computed(() => playersStore.players)

    const playersSelectedRule = (value: string[]) => {
      if (!selectedChallengeId.value) return true
      const challenge = challengesStore.challenges.find(c => c.id === selectedChallengeId.value)
      if (!challenge) return true
      if (value.length !== challenge.teamSize) {
        return `Vælg præcis ${challenge.teamSize} spillere`
      }
      return true
    }

    async function onStartChallenge() {
      if (!selectedChallengeId.value) return
      const challenge = challengesStore.challenges.find(c => c.id === selectedChallengeId.value)
      if (!challenge) return
      if (selectedPlayerIds.value.length !== challenge.teamSize) {
        alert(`Vælg præcis ${challenge.teamSize} spillere`)
        return
      }
      // Create a new match with no winners yet
      await matchesStore.addMatch({
        challengeId: challenge.id,
        playerIds: selectedPlayerIds.value,
        winners: [],
        timestamp: Date.now()
      })
      alert('Udfordring startet! Gå til resultatsiden for at registrere vindere.')
      selectedChallengeId.value = null
      selectedPlayerIds.value = []
      formRef.value.resetValidation()
    }

    return {
      selectedChallengeId,
      selectedPlayerIds,
      challengeOptions,
      playerOptions,
      onStartChallenge,
      playersSelectedRule,
      formRef
    }
  }
})
</script>
