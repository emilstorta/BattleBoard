<template>
  <v-container class="max-w-4xl mx-auto py-6">
    <v-card class="p-4">
      <h2 class="text-2xl font-semibold mb-4">Udfordringstyper</h2>
      <v-form @submit.prevent="onAddChallenge" ref="formRef">
        <v-text-field v-model="newChallenge.title" label="Titel" required></v-text-field>
        <v-textarea v-model="newChallenge.description" label="Beskrivelse" rows="2" required></v-textarea>
        <v-text-field v-model.number="newChallenge.teamSize" label="Team størrelse" type="number" min="1" required></v-text-field>
        <v-text-field v-model.number="newChallenge.points" label="Pointværdi" type="number" min="0" required></v-text-field>
        <v-btn type="submit" color="primary" class="mb-4">Tilføj udfordringstype</v-btn>
      </v-form>
      <v-list>
        <v-list-item v-for="challenge in challenges" :key="challenge.id" class="flex flex-col md:flex-row md:items-center md:justify-between">
          <div class="flex-1 w-full md:w-auto">
            <v-text-field v-model="challenge.title" label="Titel" @change="onUpdateChallenge(challenge)" dense hide-details></v-text-field>
            <v-textarea v-model="challenge.description" label="Beskrivelse" rows="1" @change="onUpdateChallenge(challenge)" dense hide-details></v-textarea>
          </div>
          <div class="flex space-x-4 mt-2 md:mt-0">
            <v-text-field v-model.number="challenge.teamSize" label="Team størrelse" type="number" min="1" @change="onUpdateChallenge(challenge)" dense hide-details class="w-24"></v-text-field>
            <v-text-field v-model.number="challenge.points" label="Pointværdi" type="number" min="0" @change="onUpdateChallenge(challenge)" dense hide-details class="w-24"></v-text-field>
            <v-btn icon color="red" @click="onDeleteChallenge(challenge.id)">
              <v-icon>mdi-delete</v-icon>
            </v-btn>
          </div>
        </v-list-item>
      </v-list>
    </v-card>
  </v-container>
</template>

<script lang="ts">
import { defineComponent, ref, onMounted } from 'vue'
import { useChallenges } from '../stores/useChallenges'

export default defineComponent({
  setup() {
    const challengesStore = useChallenges()
    const challenges = challengesStore.challenges
    const newChallenge = ref({ title: '', description: '', teamSize: 1, points: 0 })
    const formRef = ref()

    onMounted(async () => {
      await challengesStore.fetchChallenges()
      challengesStore.subscribeRealtime()
    })

    async function onAddChallenge() {
      if (!newChallenge.value.title.trim()) return
      await challengesStore.addChallenge({
        title: newChallenge.value.title.trim(),
        description: newChallenge.value.description.trim(),
        teamSize: newChallenge.value.teamSize,
        points: newChallenge.value.points
      })
      newChallenge.value = { title: '', description: '', teamSize: 1, points: 0 }
      formRef.value.resetValidation()
    }

    async function onUpdateChallenge(challenge: any) {
      if (!challenge.title.trim()) return
      await challengesStore.updateChallenge(challenge.id, {
        title: challenge.title.trim(),
        description: challenge.description.trim(),
        teamSize: challenge.teamSize,
        points: challenge.points
      })
    }

    async function onDeleteChallenge(id: string) {
      if (confirm('Er du sikker på at slette denne udfordringstype?')) {
        await challengesStore.deleteChallenge(id)
      }
    }

    return {
      challenges,
      newChallenge,
      onAddChallenge,
      onUpdateChallenge,
      onDeleteChallenge,
      formRef
    }
  }
})
</script>
