import './GameFrameContainer.scss'

/**
 * Fixed-size container that holds either the game gallery or a game iframe.
 * Used as the permanent CropTarget for screen sharing in Tequity mode —
 * content changes inside (gallery → game → different game) are captured
 * automatically without re-cropping or restarting the stream.
 *
 * @param {Object} props
 * @param {React.Ref} props.gameFrameRef - Ref attached to the outer div (used by CropTarget)
 * @param {boolean} [props.scrollable=false] - Whether inner content should scroll (true for gallery)
 * @param {React.ReactNode} props.children
 */
const GameFrameContainer = ({ gameFrameRef, scrollable = false, children }) => {
  return (
    <div className='game-frame-container' ref={gameFrameRef}>
      <div className={`game-frame-container__inner ${scrollable ? 'game-frame-container__inner--scrollable' : ''}`}>
        {children}
      </div>
    </div>
  )
}

export default GameFrameContainer
