import { Icon } from "@iconify/react"

export default function DialingScreen() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4">
      <div className="text-center">
        {/* Animated Phone Icon */}
        <div className="mb-8 flex justify-center">
          <div className="w-24 h-24 rounded-full border-4 border-yellow-500 flex items-center justify-center animate-pulse">
            <Icon icon="solar:phone-calling-bold" className="w-12 h-12 text-yellow-500" />
          </div>
        </div>

        <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">Dialing...</h1>
        <p className="text-xl text-yellow-300">Connecting you to a prospect</p>
      </div>
    </div>
  )
}
