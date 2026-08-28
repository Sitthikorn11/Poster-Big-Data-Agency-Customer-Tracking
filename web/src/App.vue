<template>
  <IconSprite />
  <PageAmbience />
  <CursorGlow />
  <NavBar />
  <HeroSection />
  <BackgroundSection />
  <ObjectivesSection />
  <ArchitectureSection />
  <BenefitsSection />
  <UsageSection />
  <TeamSection />
  <FloatingCta />
</template>

<script setup>
import { onMounted } from 'vue'
import { initTouchPolish } from './motion'
import IconSprite from './components/IconSprite.vue'
import PageAmbience from './components/PageAmbience.vue'
import CursorGlow from './components/CursorGlow.vue'
import NavBar from './components/NavBar.vue'
import FloatingCta from './components/FloatingCta.vue'
import HeroSection from './components/sections/HeroSection.vue'
import BackgroundSection from './components/sections/BackgroundSection.vue'
import ObjectivesSection from './components/sections/ObjectivesSection.vue'
import ArchitectureSection from './components/sections/ArchitectureSection.vue'
import BenefitsSection from './components/sections/BenefitsSection.vue'
import UsageSection from './components/sections/UsageSection.vue'
import TeamSection from './components/sections/TeamSection.vue'

/* The touch effect stack is wired up after the whole page is mounted, so one
   query catches every card on it — sections are all mounted here, none lazily. */
onMounted(initTouchPolish)
</script>
