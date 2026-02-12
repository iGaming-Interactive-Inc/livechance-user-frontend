import React from 'react'
import { Link } from 'react-router-dom'
import { ROUTE_PATHS } from '../../utils/constants'

const RulesContent = ({ onClose }) => {
  return (
    <>
      <p>LiveChance offers a free-to-play, social gaming experience. Eligible participants can register user accounts at www.LiveChance.com and play casino-style games together in virtual rooms (“Lobbies”) hosted by real people (“Streamers”), often through video feeds. Those who are playing games (“Players”) can chat with one another, as well as with the Streamers, as they play. Some rooms may be hosted by entertainers, such as DJs, musicians or comedians.</p>

      <p>Participants can also enter free sweepstakes (the “Sweepstakes”) by receiving “Sweeps Coins,” which can be used to participate in promotional play for a chance to win additional Sweeps Coins, which are redeemable for cash or items with cash value (“Prizes”). Each Sweepstakes begins on the first day of the current month at 12:00:00 a.m. EST and is scheduled to end on the last day of the current month at 11:59:59 p.m. EST.</p>

      <p>Alternatively, if you think you can hold the room, then be a Streamer. The brand of entertainment is your choice. Tell jokes, play music, serve up some eye candy or do whatever else will keep the party rolling. And remember, LiveChance is an adults-only website, so (almost) anything goes!</p>

      <p>These LiveChance Rules (the “Rules”) are to be read in conjunction with the LiveChance Terms of Service <Link to={ROUTE_PATHS.TERMS_AND_CONDITION} onClick={onClose}>livechance.com/terms-condition</Link> and the LiveChance Privacy Policy <Link to={ROUTE_PATHS.PRIVACY_POLICY} onClick={onClose}>livechance.com/privacy-policy</Link>. Terms that are defined in the Terms of Service have the same meaning in these Rules.</p>

      <h4>ACCEPTANCE OF THESE RULES</h4>
      <p>Participation constitutes your full and unconditional agreement to these Rules and our decisions, which are final and binding in all matters related to your use of the LiveChance platform.</p>

      <h4>NO PURCHASE OR PAYMENT NECESSARY</h4>
      <p>PARTICIPANTS ARE NOT REQUIRED TO MAKE ANY PURCHASE OR PAYMENT TO ENTER THE SWEEPSTAKES AND CANNOT INCREASE THEIR CHANCES OF WINNING OR CHANGE THE PRIZES AVAILABLE BY MAKING A PURCHASE OR A PAYMENT.</p>

      <h4>ELIGIBILITY</h4>
      <p>You must be 21 years or older to access or use LiveChance as a Streamer or a Player.</p>
      <p>You may only access and use the Platform if doing so is legal in your jurisdiction. By registering an account or participating in any games or rooms, you represent and warrant that:</p>
      <ul>
        <li>You are located in a jurisdiction where participation in free-to-play casino-style games is permitted by law.</li>
        <li>You are not accessing LiveChance from any jurisdiction that prohibits such activity, including but not limited to specific US states, territories or foreign countries.</li>
      </ul>
      <p>The Sweepstakes are open only to legal residents located in the “Permitted Territories,” which consist of states in the United States other than Connecticut, Georgia, Hawaii, Idaho, Iowa, Louisiana, Maryland, Michigan, Mississippi, Montana, Nebraska, Nevada, New Jersey, New York, North Dakota, Ohio, Tennessee, Vermont, Washington, California, Illinois (the “Restricted Territories”), and only to individuals who are at least twenty-one (21) years old or the age of majority in their jurisdiction (whichever occurs later) at the time of entry. PARTICIPATION IS VOID WHERE PROHIBITED BY LAW.</p>
      <p>It is your sole responsibility to determine whether your use of the Platform complies with all applicable local, state, and federal laws. We do not guarantee that our services are appropriate or lawful for use in any particular location, and we reserve the right to restrict access based on geographic region. If we determine that you are using the Platform from a prohibited location, your account may be suspended or permanently banned without notice.</p>
      <p>Redeeming Prizes is contingent upon fulfilling all requirements set out in these Official Sweeps Rules.</p>
      <p>LiveChance employees, any of LiveChance’s respective affiliates, subsidiaries, holding companies, advertising agencies, or any other company or individual involved with the design, production, execution or distribution of the Sweepstakes and their immediate family (spouse, parents, siblings and children, whether the relationship is by birth, marriage or adoption) and people who share the same residence are not eligible to participate.</p>
      <p>Each participant must set up a customer account (a “User Account”) with LiveChance in order to participate. If a Participant does not have a User Account, he or she can create one free of charge at www.livechance.com (the “Website”). To enter the Sweepstakes, a participant must access the Website and sign in to his or her User Account.</p>

      <h4>HOW TO COLLECT SWEEPS COINS</h4>
      <p>Participants can collect Sweeps Coins in the following ways:</p>
      <ul>
        <li>Receive Sweeps Coins by opening a User Account. Each participant receives 3.00 in Sweeps Coins when he or she opens his User Account.</li>
        <li>Receive Sweeps Coins as a free bonus when purchasing Gold Coins. Each Participant may receive Sweeps Coins as a bonus when purchasing “Gold Coins,” which are used for social game play at the Website. Gold Coins cannot be redeemed for Prizes. The number of Sweeps Coins a participant receives as a bonus for purchasing Gold Coins is displayed stated in the Website purchase window. All purchases of Gold Coins are final, and no refunds will be given.</li>
        <li>Receive Sweeps Coins by participating in promotional giveaways Participants can receive free Sweeps Coins by participating in no-cost giveaways hosted by LiveChance and/or through social media platforms affiliated with the Website from time to time.</li>
        <li>Free Mail-In Entry Method.
          <p>Participants in the United States (other than in the Restricted Territories) can receive Sweeps Coins by sending a stamped #10 envelope enclosing one (1) 3” x 5” hand-written note card the following address:</p>
          <p>XP Social, Inc.<br />PO Box 11<br />Allendale, NJ 07401</p>
          <p>Participants can only receive Sweeps Coins by post if they do the following:</p>
          <ul>
            <li>Handwrite the participant’s return address on the front of the envelope and the words: “Sweeps Coin Request.”</li>
            <li>Handwrite all of the following on only one side of the note card inserted into the envelope in the following order:
              <ul>
                <li>The participant’s full name as shown on the participant’s government-issued identification;</li>
                <li>the email address registered to the participant’s User Account;</li>
                <li>the username associated with the participant’s User Account;</li>
                <li>the User ID# associated with the participant’s User Account;</li>
                <li>the return/residential address registered to the Participant’s User; and</li>
                <li>the following statement: “I am requesting Sweeps Coins to use for participation in the LiveChance sweepstakes promotions. By submitting this request, I declare that I have read, understood, and agree to be bound by LiveChance Terms and Conditions and the Official Sweeps Rules.”</li>
              </ul>
            </li>
          </ul>
          <p>Participants are limited to making one Sweeps Coins request per outer envelope.</p>
          <p>For each request a participant submits, he or she will receive 2.00 Sweeps Coins.</p>
          <p>The Sweeps Coins awarded via this method shall be added to the eligible participant’s User Account, subject to account verification and full compliance with these Official Sweeps Rules.</p>
          <p>If the handwriting on any mail-in request is not legible, or otherwise fails to comply with this subsection 6.5, the entry will be void, and the Sweeps Coins will not be credited to the participant’s User Account. The legibility of a participant’s handwriting shall be determined by Sponsor/Promoter in its sole discretion.</p>
          <p>A mail-in request must only be made by the participant and must be posted from the state or territory of the participant’s verified residential address. Requests made by any other individual or any entity and/or posted from any other state or territory will be declared invalid, and no Sweeps Coins will be credited to the participant’s User Account.</p>
        </li>
      </ul>

      <h4>SWEEPS COIN ACCOUNTS</h4>
      <ul>
        <li>A Participant’s Sweeps Coin balance is shown in the participant’s User Account as well as in the top menu of the website when in Sweeps Coin mode.</li>
        <li>The amount of Sweeps Coins to be allocated to participants can be changed at any time by the Sponsor/Promoter in its sole discretion.</li>
        <li>Use of any automated or other system(s) to Participate, to acquire Sweeps Coins or play the games is prohibited and will result in disqualification and loss of eligibility to participate in the games.</li>
        <li>Sweeps Coins may be forfeited if a participant’s User Account is closed for any reason, or at the Sponsor/Promoter’s discretion.</li>
      </ul>

      <h4>USING SWEEPS COINS TO PLAY GAMES</h4>
      <ul>
        <li>Sweeps Coins can only be used to play Games within the Website for a chance to win additional Sweeps Coins.</li>
        <li>The Website features multiple games, and every game displays the amount of Sweeps Coins required to play. The amount of Sweeps Coins required to play each game will be detailed next to the game. A participant may be able to increase the number of Sweeps Coins he or she plays to increase his or her potential winning eligibility.</li>
        <li>Only games played with Sweeps Coins provide the opportunity to redeem winnings for Prizes. Certain promotions may offer tangible winnings in addition to or instead of Sweeps Coins. The value of these winnings will be specified in the terms of the respective promotions. Sponsor/Promoter reserves the right to change the win rates and odds of any game at any time. It is a Participant’s responsibility to check the win rate on each occasion before he or she participates.</li>
        <li>Sponsor’s/Promoter’s decisions related to the administration and operation of the Sweepstakes, the games and the amount of winnings are final and binding.</li>
      </ul>

      <h4>VERIFICATION AND CONFIRMATION OF POTENTIAL WINNERS</h4>
      <ul>
        <li>Potential Sweepstakes winners are subject to verification by Sponsor/Promoter (in any manner the Sponsor/Promoter chooses), and the decisions of Sponsor/Promoter are final and binding in all matters related to the Sweepstakes. A participant is not a winner of any Prize, even if the online screen indicates he or she is a winner, unless and until the participant’s eligibility and the potential winning play(s) has/have been verified and the participant has fully complied with these Official Sweeps Rules and been notified that verification is complete. Sponsor/Promoter will not accept screen shots or other purported evidence of winning in lieu of its validation process.</li>
        <li>Potential Prize winners must comply with these Official Sweeps Rules, and winning is contingent upon fulfilling all requirements.</li>
        <li>A potential Prize winner may be required to sign and return to Sponsor/Promoter, an affidavit/declaration of eligibility, and liability/publicity release (except where prohibited) in order to claim his/her Prize (if applicable).</li>
        <li>If a potential winner cannot be contacted, fails to properly execute and return the affidavit/declaration of eligibility and liability/publicity release within the required time period (if applicable) or fails to comply with these Official Sweeps Rules, or if the Prize or Prize notification is returned as undeliverable, the potential winner forfeits the Prize.</li>
        <li>Sponsor/Promoter reserves the right to carry out additional verification procedures for any Prize valued at $600 or more. Additional verification procedures may, for example, include requests for and examination of copies of the participant’s identification documentation and/or proof of the participant’s address, such as a utility bill.</li>
        <li>If any identification, credit or other verification check required by the sponsor/promoter cannot be completed to the sponsor/promoter’s satisfaction because the participant has not provided any documents requested by Sponsor/Promoter, in the form required by Sponsor/Promoter, within 30 days of the date the document was first requested, the redemption request will be disqualified and deemed null and void. Further, Sponsor/Promoter shall be under no obligation to continue with the verification check and may in its sole discretion deactivate the participant’s User Account.</li>
      </ul>

      <h4>PRIZES AND REDEMPTION</h4>
      <ul>
        <li>Participants cannot redeem Gold Coins for Prizes. Only Sweeps Coins won through participating in the games can be redeemed for Prizes, and every Sweeps Coin allocated to a participant must be played at least once before it can be redeemed for Prizes. Neither Gold Coins nor Sweeps Coins may be sold, transferred, assigned, gifted, traded or sublicensed.</li>
        <li><strong>SWEEPS COINS ARE SUBJECT TO A MINIMUM PRIZE REDEMPTION THRESHOLD OF $100 (US). AMOUNTS BELOW THE THRESHOLD ARE NOT ELIGIBLE FOR PRIZE REDEMPTION.</strong></li>
        <li>To be eligible for Prize redemption:
          <ul>
            <li>a participant must meet the eligibility requirements set out in Section ‎3; and</li>
            <li>the participant’s details must match those the participant’s User Account.</li>
          </ul>
        </li>
        <li>In New York and Florida, the maximum redemption value of winnings associated with any game played by the participant is US$5,000. Any Prize valued in excess of US$5,000 will be reduced to a maximum value of US$5,000. If the value of any Item won by a participant in New York or Florida exceeds US$5,000, the winning participant will not have the option of redeeming the Winning for the actual item; all other redemption options will be available, and the Prize value will be reduced to US$5,000.</li>
        <li>Sponsor/Promoter reserves the right, in its sole discretion, to limit a Participant’s redemption of Sweeps Coins to $5,000.00 per day or any other amount over any time that Sponsor/Promoter considers necessary to satisfy its regulatory obligations or the requirements of its partners and suppliers. No more than the stated number of Prizes will be awarded.</li>
        <li>Sponsor/Promoter is not responsible for any taxes or fees associated with a Prize redemption. Participants are responsible for all applicable taxes and fees, including shipping costs, if applicable, associated with Prize receipt and/or redemption.</li>
        <li>Sponsor/Promoter is not responsible for any foreign exchange transaction fees, charges or related costs that may be incurred as a result of, or in relation to, a Prize redemption, including but not limited to any losses or additional costs arising from foreign exchange fluctuations.</li>
        <li>Sweeps Coins are not transferable, and no Prize substitution will be made except as provided herein at the Sponsor’s/Promoter’s sole discretion.</li>
        <li>Prize winners will be notified by private message or email.</li>
        <li>Prizes shall be allocated to the winning participant's User Account and paid or sent to the email address and/or bank account associated with the winning participant's User Account. Sponsor/Promoter will only communicate with participants using the email address registered and associated with the participants' respective User Accounts. All requests for redemption shall remain pending until all required verification checks are completed to Sponsor/Promoter’s satisfaction.</li>
        <li>Sponsor/Promoter reserves the right to request verification documents at any time during the Prize redemption process. Such documents may include, but are not limited to: (a) identification information; (b) credit information; (c) banking information; and/or (d) other verification information that Sponsor/Promoter may reasonably require or that are required of Sponsor/Promoter under applicable laws or by relevant regulatory authorities; in order to (i) verify the participant’s identity; (ii) verify the legal and beneficial ownership of the payment method(s) used by the participant to make transactions; (iii) prevent financial crime; and/or (iv) verify the participant’s postal address.</li>
        <li>In the case of suspicious activity conducted by a participant, Sponsor/Promoter reserves the right to undertake additional verification procedures. Additional verification requests may include, but are not limited to: (a) requests for detailed financial statements or records, such as bank statements, to verify the source of funds and financial transactions; (b) requests for documents that prove the participant’s income, such as paystubs and/or tax returns; and requests for confirmation or additional details about specific transactions conducted by the participant. Sponsor/Promoter also reserves the right to conduct comprehensive background checks, including checks against public and private databases for criminal history and/or financial irregularities.</li>
        <li>Sponsor/Promoter reserves the right to refund purchases in lieu of processing a Prize redemption via the method selected by the winning participant. Such refunds will be made to the same payment source used to purchase the Coins.</li>
        <li>Sponsor/Promoter shall make its best efforts to process all requests within the quoted amount of time but does not guarantee processing times for Prizes.</li>
        <li>Sponsor/Promoter will only process one (1) Prize redemption request per User Account in any five (5)-day period.</li>
        <li>In some circumstances it may take up to thirty (30) days to process the payment of any redeemed Prizes.</li>
        <li>Redemption of Prizes may experience delays due to the identity verification process.</li>
        <li>If Sponsor/Promoter mistakenly credits any participant’s User Account with Prizes that do not belong to the participant, whether due to a technical error, human error or otherwise, the amount will remain property of Sponsor/Promoter and will be deducted from the participant’s User Account. If a participant receives a Prize that does not belong to him or her, the value of the mistakenly issued Prize will (without prejudice to other remedies and actions that may be available at law) constitute a debt owed by the participant to Sponsor/Promoter.</li>
        <li>All redemptions of Sweeps Coins will be paid in US dollars using a third-party payment provider authorized by Sponsor/Promoter.</li>
        <li>If the total value of all Prizes redeemed or requested for redemption by a participant exceeds $600 (US) within a calendar year, the participant must complete and submit an IRS Form W-9 for tax reporting purposes. Sponsor/Promoter shall make the W-9 form available through the Website or via other means, such as email request, in case submission through the Website is not possible. Failure to submit the completed W-9 form within ten (10) days of the Sponsor/Promoter’s request may result in the suspension and/or delay of Prize redemptions until the form is submitted. By participating in Prize redemptions, the participant agrees to fulfill all necessary tax documentation requirements under applicable law. The submission of the W-9 form is managed by a certified third-party vendor that is authorized by the IRS to collect taxpayer data and is compliant with applicable data protection regulations. By agreeing to these Rules, the participant also consents to the processing of their personal data by the third-party vendor. All sensitive information collected will remain confidential and will not be disclosed to any third parties. All information provided on the W-9 form must match the details previously submitted in the user profile section and must be valid and accurate. Providing incorrect, false information or the information that does not match official public IRS records may result in the voiding of prizes or delays in the redemption process.</li>
        <li>If the total value of prizes redeemed exceeds $600 within a calendar year, Sponsor/Vendor will file IRS Form W-2G for tax reporting purposes, as required by federal law. The participant acknowledges that such reporting is mandatory and agrees to cooperate fully with the Sponsor/Vendor’s compliance efforts. The filing of IRS Form W-2G by Sponsor/Vendor does not absolve the participant of his or her individual tax responsibilities.</li>
        <li>Gold Coins cannot be redeemed for Prizes.</li>
      </ul>

      <h4>WINNERS’ LIST</h4>
      <p>Except where prohibited, participation in the Sweepstakes constitutes each participant’s consent to Sponsor’s/Promoter’s and its agents’ use of the participant’s name, likeness, photograph, voice, opinions and/or hometown and state/province/territory for promotional purposes in any media, worldwide, without further payment, notice or consideration.</p>
      <p>Any participant may request and receive a list of Prize winners for any Sweepstakes within a year from the date of such request. The request must be sent in writing by mail to:</p>
      <p>XP Social, Inc.<br />PO Box 11<br />Allendale, NJ 07401</p>
      <p>The request must specify the month and year requested (one sweepstakes per request), and the requestor must enclose with the request a self-addressed, stamped envelope</p>

      <h4>LOBBIES</h4>
      <p>The Games are available in multiple Lobbies, and some Lobbies feature live Streamers who communicate with Players through streaming video. Each Lobby will be displayed on a menu on the LiveChance home page, and you can select which Lobby you want to enter. LiveChance is an adult website, and the content the Lobbies may not be suitable for children. When you enter a Lobby, you agree that you are 21 years old or older and you understand that you are entering a room that may have content that is objectionable to some people.</p>

      <h4>ATOMIC ROULETTE</h4>
      <p>While LiveChance will eventually feature a full lineup of casino-style games, the beta version features our main attraction: Atomic Roulette. It is a multiplayer virtual roulette game in which multiple players can place simulated bets in each round. The game offers an interactive experience to participants. It is played in various Lobbies, with some Lobbies hosted by Streamers.</p>

      <h5>The Game of Roulette</h5>
      <p>The roulette wheel has 38 pockets numbered 0, 00 and 1-36. Numbers 0 and 00 are colored green. Among the remaining 36 pockets, 18 are red and 18 are black. During a game of roulette, the wheel is spun, and a ball is dropped onto the spinning wheel in the opposite direction of the wheel’s rotation. As the spinning wheel slows, the ball settles into one of the pockets, and the wheel eventually comes to a complete stop. Prior to the spin, each participant stakes money on where the ball will land. He or she can wager on several outcomes, including: the color of the pocket, the exact number, odd/even, high/low (1-18/19-36) and odd/even. Each outcome is given a set of odds which determine the amount of money paid out to those who predicted it. Prior to each spin of the wheel, each participant bets on a certain outcome. If the ball ends up in a pocket that aligns with a participant’s prediction, he or she wins an amount of money equal to the product of the amount wagered and the odds given to the predicted outcome.</p>

      <h4>The Payout Table</h4>
      <table className='payout-table'>
        <tbody>
          <tr><td>Single Number Bet</td><td>35-1</td></tr>
          <tr><td>Double Number Bet</td><td>17-1</td></tr>
          <tr><td>Three Number Bet</td><td>11-1</td></tr>
          <tr><td>Four Number Bet</td><td>8-1</td></tr>
          <tr><td>Five Number Bet</td><td>6-1</td></tr>
          <tr><td>Six Number Bet</td><td>5-1</td></tr>
          <tr><td>12 Numbers</td><td>2-1</td></tr>
          <tr><td>Column Bet</td><td>2-1</td></tr>
          <tr><td>18 Numbers (1-18)</td><td>Even</td></tr>
          <tr><td>18 Numbers (19-36)</td><td>Even</td></tr>
          <tr><td>Red or Black</td><td>Even</td></tr>
          <tr><td>Odd or Even</td><td>Even</td></tr>
        </tbody>
      </table>

      <h4>Game Flow</h4>
      <p><strong>Betting Round</strong> - Players are given 30 seconds to place their bets using virtual currency (“Tokens,” as described in Section 10) that has no cash value. During this time, they can analyze their options and make their selections accordingly. A countdown timer is prominently displayed on the screen, visually indicating the remaining time in real-time.</p>
      <p><strong>Betting Rule</strong> - During each game round, players may place their bets within a designated betting period. Betting closes precisely five seconds before the spin begins. As the countdown timer reaches the final five-second mark, the system automatically prevents any new bets from being placed. During this brief period, any attempts to place, modify, or cancel bets will be denied, ensuring fairness and maintaining game integrity. Once the betting window is closed, the wheel spins, and all placed bets are considered final.</p>
      <p><strong>The Spin</strong> - After all bets are made, the roulette wheel is spun, and the ball is dropped onto the spinning wheel. When the wheel comes to a complete stop and the ball settles into one of the pockets, the number and color of the pocket into which the ball settles are announced. The result is prominently displayed on the screen, ensuring all players can clearly see the outcome. At this stage, the system automatically processes all bets. Players who placed winning bets receive their winnings based on the payout odds, and the Tokens staked on non-winning outcomes are lost. Winnings are instantly credited to the winning players' accounts.</p>
      <p><strong>Subsequent Rounds</strong> - At the end of each round, after the winning result is displayed, the game enters a short intermission before the next round begins. During this intermission, players can review the previous round’s outcome, analyze their betting strategies and prepare for the next spin. A new round then opens, allowing players to place fresh wagers. The countdown timer resets, indicating the available time to make selections before the next spin starts. Once the betting window closes, the game proceeds with spinning the wheel, ensuring a seamless and continuous gameplay experience.</p>

      <h4>Default Feature: Seamless Betting Automation</h4>
      <p>The Default-Bet feature allows players to predefine their betting preferences before starting gameplay, ensuring continuous participation even if they don’t manually place bets in a round.</p>

      <h5>Setting Up the Default-Bet</h5>
      <ul>
        <li>Before gameplay begins, the Player selects a minimum bet amount that will be automatically placed in eligible rounds.</li>
        <li>The Player also chooses a default auto-bet option from a set of predefined choices. In doing so, the Player selects the number of rounds he or she will play using the auto-bet option.</li>
        <li>The default bet is automatically made in every round played.</li>
      </ul>

      <h5>Available Default-Bet Options</h5>
      <p>Players can select one of the following predefined auto-bet choices:</p>
      <ul>
        <li>Red – Bets on all red-colored numbers.</li>
        <li>Black – Bets on all black-colored numbers.</li>
        <li>Even – Bets on all even numbers.</li>
        <li>Odd – Bets on all odd numbers.</li>
        <li>1-18 – Bets on numbers in the lower half of the roulette board (1-18).</li>
        <li>19-36 – Bets on numbers in the upper half of the roulette board (19-36).</li>
      </ul>

      <h5>Manual Bets</h5>
      <p>During any round, the Player may make a manual bet in addition to the default bet. When making a manual bet, the Player selects the type of bet he or she wants to make and the amount he or she wishes to stake.</p>
      <p>Each manual bet applies only to the round in which it is made. Manual bets do not automatically repeat like default bets do.</p>

      <h4>LIVE STREAMING</h4>
      <p>Streamers stream live video that can be viewed by anyone who has entered their Lobbies. Participants access and watch the video streams through an intuitive and user-friendly interface. Unlike traditional on-demand video platforms, where users select individual videos to play, LiveChance delivers a live streaming experience. The Players play alongside Streamers, who also play, enhancing the game with real-time interaction and excitement. The Streamer actively engages in the game, placing his or her bets and reacting to the outcomes, adding an element of unpredictability and entertainment. Players and the Streamers are seated together at virtual tables, allowing all participants to place bets simultaneously and fostering a sense of community and shared excitement. The Streamer provides live commentary, explaining the game, encouraging bets and keeping the atmosphere energetic.</p>
      <p>You must register an account to play Atomic Roulette at LiveChance or participate as a Streamer. You do this by clicking the “Register” link and following the prompts. Throughout the registration process, you will select a username and password and provide certain personal information. (This information is shared and handled in accordance with our Privacy Policy <Link to={ROUTE_PATHS.PRIVACY_POLICY} onClick={onClose}>livechance.com/privacy-policy</Link>). After you’ve entered all the information, you will receive an automated verification email. Through a link in this email, you will be signed into your account and directed to Livechance.com, where you will create an account page.</p>

      <h4>LIVE CHAT</h4>
      <p>The Live Chat feature in Atomic Roulette allows Players to communicate with Streamers and other Players in real time, creating a highly interactive and engaging multiplayer experience.</p>

      <h4>LOBBY RATINGS</h4>
      <p>Each Lobby has a designated rating that is displayed alongside its listing in the Lobby menu. The Streaming and chat content is rated as follows:</p>
      <p>‘PG’ Lobbies feature content that is suitable for all audiences. The rules are as follows:</p>
      <ul>
        <li>No profanity or vulgar language; no obscene, profane and/or foul language or gestures. There may be mild profanity, but there is no strong or repeated coarse language;</li>
        <li>No sexually explicit language and no sexual or suggestive material (such as suggestive actions or gestures, explicit descriptions of sexual activities);</li>
        <li>No references to violence that is not mild or stylized (e.g., slapstick or fantasy battles);</li>
        <li>No graphic depictions of injury or death,</li>
        <li>No nudity.</li>
        <li>No sexual activity or innuendo beyond the most subtle,</li>
        <li>Limited references to drug and/or alcohol abuse.</li>
      </ul>
      <p>‘Infinity’ Lobbies have none of the above content restrictions. (Almost) anything goes in these Lobbies, with the exception of content described in Section 13ds. If you are offended by raunchy content, do no enter these Lobbies.</p>

      <h4>HOW TO STREAM</h4>
      <p>To host a Live Stream Atomic Roulette game as a Streamer, simply select "Go Live," and complete the game set up. Enter details such as your desired Lobby name, the Lobby description and the Lobby rating, and select your default bet and amount. Then click “Go Live.” As a Streamer, you may save these settings for future sessions and even upload your own Lobby photo to further personalize your listing in the Lobby List.</p>
      <p>Streamers have a "Report" feature through which they can submit any misuse among players to the LiveChance admin staff for immediate action.</p>

      <h4>STREAMERS CODE OF CONDUCT</h4>
      <p>Acceptable conduct among Streamers includes:</p>
      <ul>
        <li>using your own balance or approved Creator Mode funds;</li>
        <li>reacting and engaging naturally with chat, and</li>
        <li>explaining gameplay mechanics.</li>
      </ul>
      <p>Streamers are forbidden from:</p>
      <ul>
        <li>guaranteeing Users that that they will win for prizes;</li>
        <li>pressuring urging, or incentivizing Users to participate or increase their purchases;</li>
        <li>telling viewers how or when to play;</li>
        <li>pooling chips or playing on behalf of others</li>
        <li>sharing off-platform links payments, or promos;</li>
        <li>misrepresenting game mechanics or game outcomes; and</li>
        <li>streaming objectional content or participating in objectionable conduct, as defined in Section 17.1.</li>
      </ul>
      <p>By participating as a Streamer, you agree to abide by the code of conduct set out in this Section 16.</p>
      <p>Violations of the code of conduct may result in stream suspension or account termination.</p>

      <h4>OBJECTIONABLE CONDUCT AND CONTENT</h4>
      <h5>Objectionable Content</h5>
      <p>Regardless of any Lobby’s rating, the following types of content are strictly forbidden at LiveChance:</p>
      <ul>
        <li><strong>Non-Consensual or Exploitative Content</strong> - Any depiction or encouragement of sexual activities without the full, informed consent of all parties. This includes content that is exploitative or abusive (e.g. sexual violence, human trafficking, or any form of coercion). Exploitative behavior or recruiting users into non-consensual situations is prohibited.</li>
        <li><strong>Pornographic Content</strong> - Graphic content depicting sexual acts, specifically content that exceeds the boundaries of R-rated content in sexual explicitness or intensity.</li>
        <li><strong>Harassment, Bullying, and Intimidation</strong> - Any targeted campaign of abuse or intimidation against another user. Repeated bullying, personal threats, doxxing (revealing personal information), or any campaign intended to silence or scare users is disallowed. Such behavior is considered harassment at all times.</li>
        <li><strong>Graphic Violence or Promotion of Violence</strong> - Extremely violent or gory content (e.g. real or staged torture, maiming, or graphic harm). Any content that glorifies or encourages violence or self-harm is prohibited. (Content that simply describes violent acts in neutral terms is discouraged but is not automatically banned unless it falls into other prohibited categories.)</li>
        <li><strong>Child Exploitation and Child Sexual Content</strong> - Under no circumstances may any sexual content involve minors. Any discussion of minors in sexual contexts, or any images/videos suggesting child exploitation, is absolutely banned. This includes any attempt to portray or imply a minor in an adult scenario. Zero tolerance.</li>
        <li><strong>Infringement of Intellectual Property</strong> - Uploading or sharing copyrighted or trademarked material without permission. For instance, posting a recorded song, movie clip, or images from another creator without authorization violates intellectual property laws. Users must only share content they own or have rights to use.</li>
        <li><strong>Hate Speech and Discrimination</strong> - Slurs, epithets, or derogatory remarks targeting any person or group based on race, ethnicity, nationality, religion, gender, sexual orientation, disability or any other protected characteristic. Any content that expresses hate, incites hatred, or disparages a group is forbidden. Any use of ethnic, racial, gender, or other slurs or symbols—even without direct harassment—is also forbidden. This includes derogatory memes, symbols, or imagery that targets a protected group. Harassing language that disparages or intimidates any group on the basis of identity is prohibited.</li>
        <li><strong>Illegal Activities</strong> - Promotion of illegal conduct (such as hacking, drug dealing, or violence) or discussion that encourages lawbreaking. Explicit offers to commit crimes, or facilitating criminal activity, will lead to immediate ban.</li>
        <li><strong>Advertising</strong> - Unsolicited advertising, mass invitations and repetitive promotional messages, unless expressly authorized by LiveChance, are prohibited.</li>
        <li><strong>Impersonation or Misleading Identity</strong> - Pretending to be someone else (another player, a host, a LiveChance employee, a celebrity, etc.) in order to deceive. Users must not falsely represent their identity or roles. Accounts impersonating others may be permanently terminated.</li>
      </ul>
      <p>These rules apply to all rooms and all users. Even in the “Infinity” Lobbies, LiveChance strictly enforces safety and legal standards. Conduct and content that violates these rules will be removed, and users will be subject to sanctions up to and including account termination.</p>

      <h5>Reporting Objectionable Conduct and Content</h5>
      <p>Users are encouraged to report any violations of these rules. To report an incident, send an email to LiveChance’s designated content team at <a href='mailto:abuse@livechance.com'>abuse@livechance.com</a>. Please include: (a) a clear description of the issue; (b) the names or IDs of the user(s) involved; and (c) any evidence you have (such as screenshots, video clips, or chat logs). Providing evidence is optional but greatly assists the review process. All reports will be reviewed by our staff and evaluated at our sole discretion. We treat reports seriously and will take action against confirmed violations. All enforcement decisions are final and binding.</p>

      <h4>COMMUNITY CONDUCT</h4>
      <p>LiveChance is more than a gaming platform—it is a social space where users interact, collaborate and entertain. To help foster a welcoming and respectful environment, all users are expected to follow these community standards:</p>
      <h5>Respect Others</h5>
      <p>Treat all participants—players, hosts, and staff—with courtesy and respect. This includes refraining from:</p>
      <ul>
        <li>insults, trolling, or aggressive behavior;</li>
        <li>unwanted flirtation or personal comments; and/or</li>
        <li>disruptive spamming or hijacking conversations</li>
      </ul>
      <h5>Be Inclusive</h5>
      <p>Do not engage in or promote discrimination, hate speech, or exclusionary behavior based on race, gender, sexual orientation, disability, nationality, religion, age, or other protected categories.</p>
      <h5>Keep It on Topic</h5>
      <p>Use chat and video streams for relevant and appropriate communication. Refrain from derailing the conversation with off-topic rants, political arguments, or self-promotion unless explicitly allowed.</p>
      <h5>No Spam or Self-Promotion</h5>
      <p>Do not use the platform to advertise other services, post repetitive messages, or solicit users for products, services, or external content—unless you are a host promoting within your authorized room.</p>
      <h5>Follow Host and Moderator Instructions</h5>
      <p>Hosts and platform moderators may set room-specific guidelines. Users are expected to comply with those instructions. Disruptive participants may be removed from rooms or subject to further moderation.</p>
      <h5>Lead by Example</h5>
      <p>If you are a host, you are responsible for setting the tone of your room. Encouraging respectful engagement and shutting down toxic behavior early will help create a more positive experience for all participants.</p>
      <p>Violations of these community guidelines may result in warnings, muting, removal from specific rooms, suspension, or permanent banning. We reserve the right to act at our sole discretion to preserve a safe and welcoming environment.</p>

      <h4>ANTI-CHEATING AND FAIR PLAY</h4>
      <p>LiveChance is committed to providing a fair and competitive experience for all users. Any form of cheating or manipulation of the Platform is strictly prohibited. Examples of cheating include, but are not limited to:</p>
      <ul>
        <li>Exploiting bugs or glitches to affect gameplay, outcomes, or token distribution.</li>
        <li>Multiple account operation by a single user to bypass limits, avoid detection, or influence game integrity.</li>
        <li>Artificial inflation of host traffic or viewership for financial gain or recognition.</li>
      </ul>
      <p>We reserve the right to monitor gameplay and user behavior, including automated detection tools, to identify and respond to unfair practices. Users found violating these policies may face penalties including suspension, token resets, permanent bans, or disqualification from hosting eligibility. Our decisions regarding fair play violations are final.</p>

      <h4>USER SAFETY AND DATA PRIVACY</h4>
      <p>We take user privacy and safety seriously. By using the Platform, you agree to:</p>
      <ul>
        <li>Protect your personal information. Never share your home address, phone number, government ID, passwords, or financial details in public chat or video streams.</li>
        <li>Respect others’ privacy. Do not ask others for personal or sensitive information. Do not attempt to record, capture, or distribute video, audio, or chat content without clear consent.</li>
        <li>Avoid impersonation. Misrepresenting your identity or pretending to be another user, Streamer or LiveChance employee is prohibited.</li>
        <li>Comply with our Privacy Policy, which outlines how we collect, use, and store data.</li>
      </ul>
      <p>All user data is handled in accordance with our Privacy Policy (located at <Link to={ROUTE_PATHS.PRIVACY_POLICY} onClick={onClose}>livechance.com/privacy-policy</Link>) and applicable laws. We use encryption and industry-standard safeguards to protect account and gameplay information. Access to certain platform features may be restricted to users who enable enhanced security features (e.g., email verification or two-factor authentication).</p>
      <p>We reserve the right to suspend accounts engaged in suspicious behavior or data misuse. If you believe your account has been compromised or see activity that threatens your safety, contact us immediately at <a href='mailto:support@livechance.com'>support@livechance.com</a>.</p>

      <h4>ENFORCEMENT AND ACCOUNT TERMINATION</h4>
      <p>We reserve the right to suspend, restrict, or permanently terminate any user account that violates these Rules. Such enforcement may occur without prior notice and at our sole discretion. Prohibited conduct that can lead to suspension or banning includes (but is not limited to): cheating or using unauthorized third-party software, persistent harassment or hate speech, posting objectionable or illicit content, operating multiple accounts to evade restrictions, repeated intellectual property infringement, and promoting competitor sites or illegal activities.</p>
      <p>Consequences for violations may range from a temporary suspension of privileges to an immediate and permanent ban. There is no appeal process: by using LiveChance, you agree that our decisions are final and binding. In every case, we aim to maintain a safe and fair environment for all users.</p>

      <h4>LIMITATIONS OF LIABILITY</h4>
      <p>Insofar as permitted by law in the respective territories, the Released Parties (as defined above) are not responsible for:</p>
      <ul>
        <li>any incorrect or inaccurate information, whether caused by a participant, printing error or by any of the equipment or programming associated with or utilized in the Sweepstakes;</li>
        <li>technical failures of any kind, including, but not limited to malfunctions, interruptions or disconnections in phone lines or network hardware or software;</li>
        <li>unauthorized human intervention in any part of the entry process or the Sweepstakes;</li>
        <li>technical or human error which may occur in the administration or operation of the Sweepstakes; or</li>
        <li>any injury or damage to persons or property which may be caused, directly or indirectly, in whole or in part, from participant’s participation in the Sweepstakes or receipt or use or misuse of any prize.</li>
      </ul>
      <p>If for any reason a participant’s Sweeps Coins or winning play is confirmed to have been erroneously deleted, lost, or otherwise destroyed or corrupted, participant’s sole remedy is replacement by Sponsor/Promotor of an equivalent amount of Sweeps Coins.</p>

      <h4>GENERAL</h4>
      <p>These Official Sweeps Rules are to be read in conjunction with the Website Terms and Conditions (“T&Cs”). Terms which are defined in the T&Cs have the same meaning in these Official Sweeps Rules.</p>
      <p><strong>PLEASE NOTE THAT THESE SWEEPS RULES INCORPORATE SECTION 11 OF THE T&Cs, WHICH INCLUDE A PROVISION WAIVING THE RIGHT TO PURSUE ANY CLASS, GROUP OR REPRESENTATIVE CLAIM AND REQUIRING YOU TO PURSUE PAST, PENDING, AND FUTURE DISPUTES BETWEEN YOU AND US THROUGH INDIVIDUAL ARBITRATION UNLESS YOU OPT OUT WITHIN THE SPECIFIED TIME FRAME. By agreeing to these Sweeps Rules, you agree to be bound by the dispute resolution and arbitration provisions contained in SECTION 24 of the T&Cs.</strong></p>
      <p>Sweeps Coins may be forfeited if a User Account is deactivated due to a violation of the Website T&Cs for any reason, or at Sponsor/Promoter’s discretion.</p>
      <p>It is the responsibility of the Participant to retain copies of transaction records and these Sweepstakes Rules, as updated from time to time.</p>
      <p>Sponsor/Promoter reserves the right to cancel, suspend and/or modify the Sweepstakes or these Official Sweeps Rules, or any part of the Sweepstakes or these Official Sweeps Rules, with immediate effect owing to circumstances outside its reasonable control and only where circumstances make it unavoidable if any fraud, technical failures or any other factor beyond Sponsor’s/Promoter’s reasonable control impairs the integrity or proper functioning of the Sweepstakes, as determined by Sponsor/Promoter in its sole discretion.</p>
      <p>Sponsor/Promoter reserves the right in its sole discretion to disqualify any individual it finds to be tampering with the entry process or the operation of the Sweepstakes or to be acting in violation of these Official Sweeps Rules or any other promotion.</p>
      <p>Any attempt by any person to deliberately undermine the legitimate operation of the Sweepstakes may be a violation of criminal and civil law, and, should such an attempt be made, Sponsor/Promoter reserves the right to seek damages from any such person to the fullest extent permitted by law. Sponsor’s/Promoter’s failure to enforce any term of these Official Sweeps Rules shall not constitute a waiver of that provision.</p>
      <p>In all other cases, Sponsor/Promoter reserves the right to cancel, suspend and/or modify the Sweepstakes. Any notice regarding cancellation, suspension and/or modification will be posted at livechance.com</p>
      <p>In the event of modifying the Sweepstakes, a participant’s continued enrollment and/or participation in the Sweepstakes constitutes acceptance of the modified terms.</p>
      <p>Information collected from participants is subject to the Sponsor’s/Promoter’s Privacy Policy which is available at <Link to={ROUTE_PATHS.PRIVACY_POLICY} onClick={onClose}>livechance.com/privacy-policy</Link></p>

      <h4>CONTACT & SUPPORT</h4>
      <p>Problems? Feedback? Questions? Use the in-platform feedback button or email us directly via the customer support feature on the site.</p>
    </>
  )
}

export default RulesContent
