import React from 'react'
import { LiveIcon } from '../../icons'

const AtomicRoulette = () => {
    return (
        <div className='atomic-roulette d-flex justify-content-between align-items-center'>
            <div className='atomic-content'>
                <h2>
                    LIVE
                    <span>
                        Atomic Roulette <sup>BET</sup>
                    </span>
                </h2>
                <p className='m-0'>
                    Live Player Auto-Roulette synced to the Atomic Clock.
                </p>
                <button className='common-btn w-100 border-0 mb-2 cursor-pointer'>
                    Play Now
                </button>
                <button className='live-btn bg-transparent w-100 d-flex justify-content-center align-items-center gap-2 cursor-pointer'>
                    <LiveIcon /> Go Live
                </button>
            </div>

            <div className='atomic-img'>
                <img src="/assets/images/atomic-process.png" alt='atomic process' className='d-none d-sm-block' />
                <img src="/assets/images/atomic-process-mobile.png" alt='atomic process' className='d-sm-none' />
            </div>
        </div>
    )
}

export default AtomicRoulette