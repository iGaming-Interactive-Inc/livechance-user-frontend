import { lazy } from 'react'
import ComingSoonPage from '../pages/ComingSoonPage'
import favoritesGamesSection from '../pages/FavoritesGames'
import FeedbackPage from '../pages/FeedbackPage'
import HomeCasinoGamePlay from '../pages/Home/HomeCasinoGamePlay'
import Partnership from '../pages/Home/Partnership'
import KycVerification from '../pages/KycVerification'
import MaintenancePage from '../pages/MaintenancePage'
import PartnerPrograms from '../pages/PartnerProgram'
import RecentlyPlayedGamesSection from '../pages/RecentlyPlayedGame'
// import SettingsSection from '../pages/SettingsSection'
import TransactionsSection from '../pages/TransactionsSection'
import { ROUTE_PATHS } from '../utils/constants'

// const BlackjackGame = lazy(() =>
//   import('../pages/AHOriginalsGames/Blackjack/BlackjackGame')
// )
const BlackjackGameCategory = lazy(() =>
  import('../pages/AHOriginalsGames/Blackjack/BlackjackGame/BlackjackGameCategory')
)
const RouletteGameCategory = lazy(() =>
  import('../pages/AHOriginalsGames/Roulette/RouletteGame/components/RouletteGameCategory')
)
// const RouletteGame = lazy(() =>
//   import('../pages/AHOriginalsGames/Roulette/RouletteGame')
// )

const LandingPageContainer = lazy(() =>
  import('../pages/LandingPageContainer')
)
const BetHistory = lazy(() =>
  import('../pages/ProfileContentWrapper/ContentPage/BetHistoryContainer')
)
const ChangePasswordSection = lazy(() =>
  import(
    '../pages/ProfileContentWrapper/ContentPage/ChangePasswordSection'
  )
)
const DepositSection = lazy(() =>
  import('../pages/ProfileContentWrapper/ContentPage/DepositSection')
)
const GameLimitSection = lazy(() =>
  import('../pages/ProfileContentWrapper/ContentPage/GameLimitSection')
)
const ProfileDetails = lazy(() =>
  import('../pages/ProfileContentWrapper/ContentPage/ProfileDetails')
)
const ReferralSection = lazy(() =>
  import('../pages/ProfileContentWrapper/ContentPage/ReferralSection')
)
const TransactionSection = lazy(() =>
  import('../pages/ProfileContentWrapper/ContentPage/TransactionSection')
)
const WithdrawSection = lazy(() =>
  import('../pages/ProfileContentWrapper/ContentPage/WithdrawSection')
)
// const CrashGame = lazy(() =>
//   import('../pages/AHOriginalsGames/CrashGame/CrashGame')
// )
// const DiceGame = lazy(() =>
//   import('../pages/AHOriginalsGames/DiceGame')
// )
const ProfileWrapper = lazy(() =>
  import('../pages/ProfileContentWrapper/index')
)
const SiteInfo = lazy(() => import('../pages/SiteInfo'))
const PrivacyPolicy = lazy(() => import('../pages/SiteInfo/PrivacyPolicy'))
const Rules = lazy(() => import('../pages/SiteInfo/Rules'))
const TermsCondition = lazy(() => import('../pages/SiteInfo/TermsCondition'))
const Home = lazy(() => import('../pages/Home'))
const CasinoLandingPage = lazy(() => import('../pages/Casino'))
const ResetPassword = lazy(() => import('../pages/ResetPassword'))
const UserFeedBackPage = lazy(() => import('../pages/UserFeedBack'))
const Rewards = lazy(() => import('../pages/Rewards'))
const GetCoins = lazy(() => import('../pages/GetCoins'))

const InviteRedirect = lazy(() => import('../pages/Invite'))
// const AtomicRoulette = lazy(() =>
//   import('../pages/AHOriginalsGames/Roulette/AtomicRoulette/GameDefaultFilter')
// )
// const AtomicRouletteGameListing = lazy(() =>
//   import('../pages/AHOriginalsGames/Roulette/AtomicRoulette/GameList')
// )
// const AtomicRouletteGame = lazy(() =>
//   import('../pages/AHOriginalsGames/Roulette/AtomicRoulette/Game')
// )

// Atomic Roulette Components import

// const LandingPage = lazy(() =>
//   import('../pages/AHOriginalsGames/AtomicRouletteGame/pages/LandingPage')
// )
const LobbyStreamsList = lazy(() =>
  import('../pages/AHOriginalsGames/AtomicRouletteGame/pages/LobbyListingForStreams')
)
const PlayerGameLobbyPage = lazy(() =>
  import('../pages/AHOriginalsGames/AtomicRouletteGame/pages/PlayerGameLobbyPage')
)
const HostLobbyGame = lazy(() =>
  import('../pages/AHOriginalsGames/AtomicRouletteGame/pages/StreamerGamePage')
)
const PlayerLobbyGame = lazy(() =>
  import('../pages/AHOriginalsGames/AtomicRouletteGame/pages/PlayersGamePage')
)
const HostLobbyPage = lazy(() =>
  import('../pages/AHOriginalsGames/AtomicRouletteGame/pages/StartAStream')
)
const CasinoGamesCategoryWise = lazy(() =>
  import('../pages/Casino/CasinoGamesCategoryWise')
)
const UserProfilePage = lazy(() =>
  import('../pages/UserProfilePage')
)

const routesList = [
  {
    path: ROUTE_PATHS.HOME,
    component: LandingPageContainer,
    child: ResetPassword,
    isPrivate: false,
    showHeader: true,
    showFooter: true
  },
  {
    path: ROUTE_PATHS.GET_COINS,
    component: GetCoins,
    showFooter: false
  },
  {
    path: ROUTE_PATHS.HOME_SIGNUP,
    component: LandingPageContainer,
    child: ResetPassword,
    isPrivate: false,
    showHeader: true,
    showFooter: true
  },
  {
    path: ROUTE_PATHS.LOGIN,
    showHeader: true,
    showFooter: true,
    component: Home
  },
  {
    path: ROUTE_PATHS.SIGNUP,
    showHeader: true,
    showFooter: true,
    component: Home
  },
  {
    path: ROUTE_PATHS.INVITE,
    showHeader: true,
    isPrivate: false,
    showFooter: true,
    component: InviteRedirect
  },
  // {
  //   path: ROUTE_PATHS.CRASH_GAME,
  //   component: CrashGame,
  //   isPrivate: false,
  //   showHeader: true,
  //   showFooter: false
  // },
  // {
  //   path: ROUTE_PATHS.DICE_GAME,
  //   component: DiceGame,
  //   // isPrivate: true,
  //   showHeader: true,
  //   showFooter: true
  // },
  {
    path: ROUTE_PATHS.PROFILE.ROOT,
    component: ProfileWrapper,
    child: ProfileDetails,
    isPrivate: true
  },
  {
    path: ROUTE_PATHS.PROFILE.BET_HISTORY,
    component: ProfileWrapper,
    child: BetHistory,
    isPrivate: true
  },
  {
    path: ROUTE_PATHS.PROFILE.TRANSACTIONS,
    component: ProfileWrapper,
    child: TransactionSection,
    isPrivate: true
  },
  {
    path: ROUTE_PATHS.PROFILE.DEPOSIT,
    component: ProfileWrapper,
    child: DepositSection,
    isPrivate: true
  },
  {
    path: ROUTE_PATHS.PROFILE.CASHOUT,
    component: ProfileWrapper,
    child: WithdrawSection,
    isPrivate: true
  },
  {
    path: ROUTE_PATHS.PROFILE.GAME_LIMITS,
    component: ProfileWrapper,
    child: GameLimitSection,
    isPrivate: true
  },
  {
    path: ROUTE_PATHS.PROFILE.REFERRAL,
    component: ProfileWrapper,
    child: ReferralSection,
    isPrivate: true
  },
  {
    path: ROUTE_PATHS.PROFILE.CHANGE_PASSWORD,
    component: ProfileWrapper,
    child: ChangePasswordSection,
    isPrivate: true
  },
  {
    path: ROUTE_PATHS.VERIFY_EMAIL,
    component: Home,
    // child: Home,
    showHeader: true,
    showFooter: true
  },
  {
    path: ROUTE_PATHS.RESET_PASSWORD,
    component: Home,
    child: ResetPassword,
    showHeader: true,
    showFooter: true
  },
  {
    path: ROUTE_PATHS.CASINO_GAMES,
    component: HomeCasinoGamePlay,
    showHeader: true,
    showFooter: true,
    isPrivate: true
  },
  {
    path: ROUTE_PATHS.CASINO,
    component: CasinoLandingPage,
    showHeader: true,
    showFooter: true
  },
  {
    path: ROUTE_PATHS.GAME_CATEGORY,
    component: CasinoGamesCategoryWise,
    showHeader: true,
    showFooter: true
  },
  {
    path: ROUTE_PATHS.SLOTS,
    component: CasinoLandingPage,
    showHeader: true,
    showFooter: true
  },
  {
    path: ROUTE_PATHS.GAME_SHOW,
    component: CasinoLandingPage,
    showHeader: true,
    showFooter: true
  },
  {
    path: ROUTE_PATHS.FAV_CATEGORY,
    component: favoritesGamesSection,
    showHeader: true,
    showFooter: true,
    isPrivate: true
  },
  {
    path: ROUTE_PATHS.RECENTLY_PLAYED,
    component: RecentlyPlayedGamesSection,
    showHeader: true,
    showFooter: true,
    isPrivate: true
  },
  {
    path: ROUTE_PATHS.FEEDBACK,
    component: UserFeedBackPage,
    showHeader: true,
    isPrivate: true,
    showFooter: true
  },
  {
    path: ROUTE_PATHS.PARTNER_PROGRAM,
    component: Partnership,
    showHeader: true,
    showFooter: true,
    isPrivate: false
  },
  {
    path: ROUTE_PATHS.PARTNER_TYPE,
    component: PartnerPrograms,
    showHeader: true,
    showFooter: true,
    isPrivate: false
  },
  {
    path: ROUTE_PATHS.LOYALTY_PROGRAM,
    component: ComingSoonPage,
    showHeader: true,
    showFooter: true,
    isPrivate: false
  },
  {
    path: ROUTE_PATHS.BLOG,
    component: ComingSoonPage,
    showHeader: true,
    showFooter: true,
    isPrivate: false
  },
  {
    path: ROUTE_PATHS.LIVE_SUPPORT,
    component: ComingSoonPage,
    showHeader: true,
    showFooter: true,
    isPrivate: false
  },
  {
    path: ROUTE_PATHS.PROMOTION,
    component: ComingSoonPage,
    showHeader: true,
    showFooter: true,
    isPrivate: false
  },
  {
    path: ROUTE_PATHS.SPONSORSHIP,
    component: ComingSoonPage,
    showHeader: true,
    showFooter: true,
    isPrivate: false
  },

  {
    path: ROUTE_PATHS.SITE_INFO,
    component: SiteInfo
  },
  {
    path: ROUTE_PATHS.TERMS_AND_CONDITION,
    component: TermsCondition,
    showHeader: true,
    showFooter: true
  },
  {
    path: ROUTE_PATHS.PRIVACY_POLICY,
    component: PrivacyPolicy,
    showHeader: true,
    showFooter: true
  },
  {
    path: ROUTE_PATHS.RULES,
    component: Rules,
    showHeader: true,
    showFooter: true
  },
  //
  // {
  //   path: ROUTE_PATHS.SETTINGS,
  //   component: SettingsSection,
  //   isPrivate: true,
  //   showHeader: true,
  //   showFooter: true
  // },
  {
    path: ROUTE_PATHS.TRANSACTIONS,
    component: TransactionsSection,
    isPrivate: true,
    showHeader: true,
    showFooter: true
  },
  // {
  //   path: ROUTE_PATHS.BLACKJACK_GAME,
  //   component: BlackjackGame,
  //   showHeader: true,
  //   showFooter: true
  // },
  {
    path: ROUTE_PATHS.ALL_BLACKJACK_GAMES,
    component: BlackjackGameCategory,
    showHeader: true,
    showFooter: true
  },
  {
    path: ROUTE_PATHS.ALL_ROULETTE_GAMES,
    component: RouletteGameCategory,
    showHeader: true,
    showFooter: true
  },
  {
    path: ROUTE_PATHS.BACCARAT,
    component: CasinoLandingPage,
    showHeader: true,
    showFooter: true
  },
  // {
  //   path: ROUTE_PATHS.ROULETTE,
  //   component: RouletteGame,
  //   showHeader: true,
  //   showFooter: true
  // },
  // {
  //   path: ROUTE_PATHS.ATOMIC_ROULETTE,
  //   component: AtomicRoulette,
  //   showHeader: true,
  //   showFooter: true
  // },
  // {
  //   path: ROUTE_PATHS.ATOMIC_ROULETTE_ROOMS_LIST,
  //   component: AtomicRouletteGameListing,
  //   isPrivate: true,
  //   showHeader: true,
  //   showFooter: true
  // },
  // {
  //   path: ROUTE_PATHS.ATOMIC_ROULETTE_GAME,
  //   component: AtomicRouletteGame,
  //   isPrivate: true,
  //   showHeader: true,
  //   showFooter: true
  // },
  {
    path: ROUTE_PATHS.KYC,
    component: KycVerification,
    isPrivate: true,
    showHeader: true,
    showFooter: true
  },
  {
    path: ROUTE_PATHS.REWARDS,
    component: Rewards,
    isPrivate: true,
    showHeader: true,
    showFooter: true
  },
  {
    path: ROUTE_PATHS.MAINTENANCE_PAGE,
    component: MaintenancePage,
    isPrivate: false,
    showHeader: true,
    showFooter: true
  },
  {
    path: ROUTE_PATHS.FEEDBACK_PAGE,
    component: FeedbackPage,
    isPrivate: true,
    showHeader: true,
    showFooter: true
  },

  // User Profile Page (/@username)
  {
    path: ROUTE_PATHS.USER_PROFILE,
    component: UserProfilePage,
    isPrivate: false,
    showHeader: true,
    showFooter: true
  },

  // Atomic Roulette Components
  // {
  //   path: ROUTE_PATHS.ATOMIC_ROULETTE_LANDING,
  //   component: LandingPage,
  //   isPrivate: false,
  //   showHeader: true,
  //   showFooter: true
  // },
  {
    path: ROUTE_PATHS.LOBBY_STREAMS_LIST,
    component: LobbyStreamsList,
    isPrivate: true,
    showHeader: true,
    showFooter: true
  },
  {
    path: ROUTE_PATHS.PLAYER_DEFAULT_LOBBY_PAGE,
    component: PlayerGameLobbyPage,
    isPrivate: true,
    showHeader: true,
    showFooter: true
  },
  {
    path: ROUTE_PATHS.PLAYER_LOBBY_GAME,
    component: PlayerLobbyGame,
    isPrivate: true,
    showHeader: true,
    showFooter: true
  },
  {
    path: ROUTE_PATHS.GO_LIVE_SETUP,
    component: HostLobbyPage,
    isPrivate: true,
    showHeader: true,
    showFooter: true
  },
  {
    path: ROUTE_PATHS.HOST_DEFAULT_SETTINGS_PAGE,
    component: HostLobbyPage,
    isPrivate: true,
    showHeader: true,
    showFooter: true
  },
  {
    path: ROUTE_PATHS.HOST_LOBBY_GAME,
    component: HostLobbyGame,
    isPrivate: true,
    showHeader: true,
    showFooter: true
  }

]

export default routesList
