
import * as React from "react"
import type { HTMLMotionProps } from "framer-motion"
import { motion } from "framer-motion"

// Utility to combine classes
function cn(...classes: (string | undefined | null | false)[]) {
  return classes.filter(Boolean).join(' ');
}

const TRANSITION_CONFIG = {
  duration: 0.7,
  ease: [0.4, 0.2, 0.2, 1],
} as const

const TRANSFORM_STYLES: React.CSSProperties = {
  transformStyle: "preserve-3d",
  perspective: "1000px",
  backfaceVisibility: "hidden",
}

type FlipDirection = "horizontal" | "vertical"

interface FlipCardProps extends React.HTMLAttributes<HTMLDivElement> {
  flipDirection?: FlipDirection
  isFlipped?: boolean
  onFlip?: (isFlipped: boolean) => void
  disabled?: boolean
  mode?: "hover" | "click"
}

interface FlipCardContextValue {
  isFlipped: boolean
  flipDirection: FlipDirection
  disabled?: boolean
}

const FlipCardContext = React.createContext<FlipCardContextValue | undefined>(
  undefined
)

function useFlipCardContext() {
  const context = React.useContext(FlipCardContext)
  if (!context) {
    throw new Error("useFlipCardContext must be used within a FlipCard")
  }
  return context
}

const FlipCard = React.forwardRef<HTMLDivElement, FlipCardProps>(
  (
    {
      className,
      flipDirection = "horizontal",
      isFlipped = false,
      onFlip,
      disabled,
      mode = "click",
      ...props
    },
    ref
  ) => {
    
    // Internal state handling for Hover mode if not fully controlled externally for hover
    // However, since StudySession controls state, we will trust the props.
    // We only trigger callbacks here.

    const handleMouseEnter = React.useCallback(() => {
      if (!disabled && mode === "hover") {
        onFlip?.(true)
      }
    }, [disabled, onFlip, mode])

    const handleMouseLeave = React.useCallback(() => {
      if (!disabled && mode === "hover") {
        onFlip?.(false)
      }
    }, [disabled, onFlip, mode])

    const handleClick = React.useCallback(() => {
      if (!disabled && mode === "click") {
        onFlip?.(!isFlipped)
      }
    }, [disabled, mode, isFlipped, onFlip])

    const contextValue = React.useMemo(
      () => ({ isFlipped, flipDirection, disabled }),
      [isFlipped, flipDirection, disabled]
    )

    return (
      <FlipCardContext.Provider value={contextValue}>
        <div
          ref={ref}
          className={cn(
            "relative border-none bg-none shadow-none cursor-pointer",
            disabled && "pointer-events-none",
            className
          )}
          style={{
            ...TRANSFORM_STYLES,
            ...props.style,
          }}
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
          onClick={handleClick}
          role="button"
          tabIndex={disabled ? -1 : 0}
          aria-pressed={isFlipped}
          {...props}
        />
      </FlipCardContext.Provider>
    )
  }
)
FlipCard.displayName = "FlipCard"

const FlipCardFront = React.forwardRef<HTMLDivElement, HTMLMotionProps<"div">>(
  ({ className, ...props }, ref) => {
    const { isFlipped, flipDirection } = useFlipCardContext()

    const rotation = React.useMemo(() => {
      if (!isFlipped) return { rotateX: 0, rotateY: 0 }
      return flipDirection === "horizontal"
        ? { rotateY: -180, rotateX: 0 }
        : { rotateX: -180, rotateY: 0 }
    }, [isFlipped, flipDirection])

    return (
      <motion.div
        ref={ref}
        className={cn(
          "absolute inset-0 z-20 size-full overflow-hidden backface-hidden",
          className
        )}
        initial={false}
        animate={rotation}
        transition={TRANSITION_CONFIG}
        style={{
          ...TRANSFORM_STYLES,
          ...props.style,
        }}
        {...props}
      />
    )
  }
)
FlipCardFront.displayName = "FlipCardFront"

const FlipCardBack = React.forwardRef<HTMLDivElement, HTMLMotionProps<"div">>(
  ({ className, ...props }, ref) => {
    const { isFlipped, flipDirection } = useFlipCardContext()

    const rotation = React.useMemo(() => {
      if (isFlipped) return { rotateX: 0, rotateY: 0 }
      return flipDirection === "horizontal"
        ? { rotateY: 180, rotateX: 0 }
        : { rotateX: 180, rotateY: 0 }
    }, [isFlipped, flipDirection])

    return (
      <motion.div
        ref={ref}
        className={cn("absolute inset-0 z-10 size-full backface-hidden", className)}
        initial={false}
        animate={rotation}
        transition={TRANSITION_CONFIG}
        style={{
          ...TRANSFORM_STYLES,
          ...props.style,
        }}
        {...props}
      />
    )
  }
)
FlipCardBack.displayName = "FlipCardBack"

export { FlipCard, FlipCardFront, FlipCardBack }
