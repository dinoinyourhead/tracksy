import Link from 'next/link'
import { MailOpen } from 'lucide-react'

export default function ConfirmPage() {
  return (
    <div className="w-full glass rounded-2xl p-8 shadow-2xl text-center">
      <div className="flex justify-center mb-6">
        <div className="p-4 bg-primary/10 rounded-full text-primary animate-bounce">
          <MailOpen className="w-12 h-12" />
        </div>
      </div>
      
      <h1 className="text-3xl font-extrabold mb-4 bg-gradient-to-r from-indigo-400 via-indigo-500 to-purple-500 bg-clip-text text-transparent">
        E-Mail bestätigen
      </h1>
      
      <p className="text-zinc-300 text-sm leading-relaxed mb-8">
        Wir haben dir einen Bestätigungslink an deine E-Mail-Adresse gesendet. 
        Bitte überprüfe deinen Posteingang (und eventuell den Spam-Ordner) und klicke auf den Link, um dein Konto zu aktivieren.
      </p>

      <Link
        href="/login"
        className="inline-block w-full py-3 px-4 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-foreground font-medium shadow-md transition-colors"
      >
        Zurück zum Login
      </Link>
    </div>
  )
}
