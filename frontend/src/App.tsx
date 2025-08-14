import { Routes, Route } from 'react-router-dom'
import { WalletProvider } from '@/components/providers/WalletProvider'
import { Layout } from '@/components/layout/Layout'
import { Dashboard } from '@/pages/Dashboard'
import { Analysis } from '@/pages/Analysis'
import { CreatePosition } from '@/pages/CreatePosition'
import { Portfolio } from '@/pages/Portfolio'
import { Analytics } from '@/pages/Analytics'
import { Settings } from '@/pages/Settings'
import { NotFound } from '@/pages/NotFound'

function App() {
  return (
    <WalletProvider>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/analysis" element={<Analysis />} />
          <Route path="/create" element={<CreatePosition />} />
          <Route path="/portfolio" element={<Portfolio />} />
          <Route path="/analytics" element={<Analytics />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Layout>
    </WalletProvider>
  )
}

export default App
