import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import Navbar from '../components/landing/Navbar'
import HeroSection from '../components/landing/HeroSection'
import AboutSection from '../components/landing/AboutSection'
import TestimonialSection from '../components/landing/TestimonialSection'
import NewsSection from '../components/landing/NewsSection'
import JobsSection from '../components/landing/JobsSection'
import PodcastSection from '../components/landing/PodcastSection'
import BusinessSection from '../components/landing/BusinessSection'
import GallerySection from '../components/landing/GallerySection'
import ContactSection from '../components/landing/ContactSection'
import Footer from '../components/landing/Footer'

export default function LandingPage() {
  const [settings, setSettings] = useState(null)
  const [news, setNews] = useState([])
  const [jobs, setJobs] = useState([])
  const [podcasts, setPodcasts] = useState([])
  const [testimonials, setTestimonials] = useState([])
  const [businesses, setBusinesses] = useState([])
  const [galleries, setGalleries] = useState([])

  useEffect(() => { fetchData() }, [])

  const fetchData = async () => {
    const [cfg, newsData, jobsData, podcastData, testiData, bizData, galData] = await Promise.all([
      supabase.from('landing_settings').select('*').single(),
      supabase.from('news').select('*').eq('status', 'published').order('created_at', { ascending: false }).limit(3),
      supabase.from('job_vacancies').select('*, profiles(full_name, units)').eq('status', 'active').order('created_at', { ascending: false }).limit(4),
      supabase.from('podcasts').select('*, profiles(full_name, units)').eq('status', 'active').order('created_at', { ascending: false }).limit(4),
      supabase.from('testimonials').select('*, profiles(full_name, avatar_url, current_job, current_company, units, graduation_year)').eq('status', 'approved').order('created_at', { ascending: false }).limit(6),
      supabase.from('businesses').select('*').eq('status', 'approved').order('is_featured', { ascending: false }).order('created_at', { ascending: false }).limit(8),
      supabase.from('galleries').select('*').order('sort_order').order('created_at', { ascending: false }).limit(12),
    ])
    if (cfg.data) setSettings(cfg.data)
    if (newsData.data) setNews(newsData.data)
    if (jobsData.data) setJobs(jobsData.data)
    if (podcastData.data) setPodcasts(podcastData.data)
    if (testiData.data) setTestimonials(testiData.data)
    if (bizData.data) setBusinesses(bizData.data)
    if (galData.data) setGalleries(galData.data)
  }

  return (
    <div className="min-h-screen">
      <Navbar settings={settings} />
      <HeroSection settings={settings} />
      <AboutSection settings={settings} />
      <TestimonialSection testimonials={testimonials} settings={settings} />
      <NewsSection news={news} settings={settings} />
      <JobsSection jobs={jobs} settings={settings} />
      <PodcastSection podcasts={podcasts} settings={settings} />
      <BusinessSection businesses={businesses} settings={settings} />
      <GallerySection galleries={galleries} settings={settings} />
      <ContactSection settings={settings} />
      <Footer settings={settings} />
    </div>
  )
}
