import React from 'react'
import CommonModal from '../CommonModal'
import './LegalPopups.scss'

const PrivacyPolicyModal = ({ show, onClose }) => {
  return (
    <CommonModal
      show={show}
      onClose={onClose}
      title='Privacy Policy'
      footer
    >
      <div className='legal-modal-content'>
        <h4>LIVECHANCE PRIVACY POLICY</h4>
        <p>At Livechance.com (“LiveChance,” “we,” “us” and “our”), we respect your privacy and are committed to protecting your Personal Information by complying with this policy (the “Privacy Policy”).</p>
        <p>
          The Privacy Policy is part of the LiveChance Terms of Service <a>&lt;hyperlink&gt;</a> and applies to all users of our services (each, a “User,” collectively, the “Users”), which includes our products, content, website and applications (collectively, the “Services”), and to people that create accounts (“Accounts”) with us through our website and/or mobile applications (collectively, the “Applications”), upload content to our platform (the “Platform”), purchase products through the Applications or link their other online profiles to the Applications. By using the Services, or by creating or linking an Account, you signify your consent to the terms of the Privacy Policy. If you do not agree with any terms of the Privacy Policy, please do not use the Services or submit any personal information to us.
        </p>

        <p>This Privacy Policy contains the following information, which you can access by scrolling down:</p>
        <ul>
          <li>Personal Information We Collect</li>
          <li>How We Collect Information through Technological Means</li>
          <li>How We Use and Disclose Information Collected from You</li>
          <li>How We Protect Personal Information</li>
          <li>Storage and Processing of Information</li>
          <li>Third Party Collection of Information</li>
          <li>Do Not Track</li>
          <li>Your Rights</li>
          <li>Accessing Your Personal Information</li>
          <li>Deletion of Personal Information</li>
          <li>Opting Out</li>
          <li>Unregistered Users</li>
          <li>Response Timing and Format</li>
          <li>Age Restriction</li>
          <li>Changes to the Privacy Policy</li>
          <li>How to Contact Us</li>
        </ul>

        <h4>Personal Information We Collect</h4>
        <p>
          “Personal information” is any information that could, alone or together with other information, personally identify, or otherwise be reasonably linked or connected with, a particular consumer or household. Information such as a username and password, an email address, a real name, an Internet protocol (IP) address and a photograph are examples of Personal Information. We collect Personal Information when you voluntarily provide it through the Services, or when you provide it to us through the following other means:
        </p>
        <ul>
          <li>when you engage with our content on social media;</li>
          <li>through your interactions with the Applications;</li>
          <li>by opening/clicking/responding to email marketing;</li>
          <li>through third-party tracking pixels on the platform; and</li>
          <li>through single-sign-on, which allows you to log into the Applications through third-party platforms, including, but not limited to the Android and Apple IOS platforms, and enables us to collect data through that process, including, without limitation:
            <ul>
              <li>your username;</li>
              <li>who you follow;</li>
              <li>your followers;</li>
              <li>subscribers;</li>
              <li>whom you subscribe to; and</li>
              <li>your account profile picture.</li>
            </ul>
          </li>
        </ul>

        <p>We may collect Personal Information when you:</p>
        <ul>
          <li>contact us through email, telephone, mail; or other correspondence;</li>
          <li>register for or request a service we provide or which we make available to you through the Services;</li>
          <li>register or link an account on the Platform;</li>
          <li>upload content to the Platform;</li>
          <li>create an Account, which may include your name, address, email, phone number, date of birth, payment or banking information, and government ID;</li>
          <li>enter into a “VIP Room” hosted on the Platform;</li>
          <li>participate in any of the games offered on the Platform (the “Games”);</li>
          <li>fill out questionnaires concerning the Services;</li>
          <li>communicate with LiveChance;</li>
          <li>submit information about product purchases;</li>
          <li>submit information about your business, including financial information;</li>
          <li>engage with our content on social media; or</li>
          <li>interact with the LiveChance on social media.</li>
        </ul>

        <p>We may collect the following Personal Information:</p>
        <ul>
          <li>your full name;</li>
          <li>contact information, such as your address, telephone number, or email address;</li>
          <li>your physical location and/or shipping address (if you win any deliverable prize);</li>
          <li>your date of birth;</li>
          <li>your username on the Services;</li>
          <li>your username from third-party accounts which you have linked to our Services (each such account, a “Linked-Account”);</li>
          <li>your account profile picture;</li>
          <li>your Linked-Account profile picture;</li>
          <li>video submitted to us by you;</li>
          <li>audio submitted to us by you;</li>
          <li>social media data, including without limitation: who you follow, your followers, subscribers and who you subscribe to;</li>
          <li>your payment and banking information;</li>
          <li>information provided by third-party payment processors;</li>
          <li>your location;</li>
          <li>your site activity history, behaviors, preferences and settings; and</li>
          <li>any other Personal Information that you choose to submit to us.</li>
        </ul>

        <p>We collect certain information when you:</p>
        <ul>
          <li>register an Account;</li>
          <li>update your profile, account settings, profile picture, etc.;</li>
          <li>opt in to email and SMS marketing communications;</li>
          <li>enter a VIP Room;</li>
          <li>Play a Game;</li>
          <li>open, click on, or otherwise engage with email or SMS marketing content; and</li>
          <li>follow/unfollow Users on the Platform.</li>
        </ul>

        <p>This information may include:</p>
        <ul>
          <li>information about how, when and where you use the Services;</li>
          <li>error logging, event recording and user experience data;</li>
          <li>whether you have entered a VIP Room and/or participated in the Games; or</li>
          <li>the settings you use when using the Services.</li>
        </ul>

        <p>We also collect information about you from third parties. We may obtain this information from sources such as:</p>
        <ul>
          <li>our business partners;</li>
          <li>our clients and customers; and</li>
          <li>third-party service providers, including IOS, Android and any other such third-party service providers we may use.</li>
        </ul>

        <h4>How We Collect Information through Technological Means</h4>
        <p>
          When you use the Services, we may collect information that is automatically sent to us by your web browser or your device which runs our applications. This information may include your domain name and your IP address. We may also collect other information, such as the type of browser you use, which of our site’s pages you view, and the files you request. Additionally, we may also collect other technical and system log information from you, such as:
        </p>
        <ul>
          <li>the hardware you use to interact with our Services;</li>
          <li>operating system and version information;</li>
          <li>software you use;</li>
          <li>API access tokens;</li>
          <li>mobile network information;</li>
          <li>pages you view when using the Services;</li>
          <li>your unique device identifier;</li>
          <li>your system activity;</li>
          <li>software debug and crash information; and</li>
          <li>referral website address used to access our website.</li>
        </ul>

        <p>We use this information to improve our understanding of how Users use the Services and to improve the Services. The amount of information that is sent to us by technological means depends on your browser or device and the settings you use. Please refer to the instructions provided by your browser or device if you want to learn more about what information it sends to services you use or how you may change or restrict this.</p>

        <p>We and third parties we partner with may use cookies, web beacons, API access tokens, tracking pixels, flash cookies (also known as locally shared objects), HTML5 cookies, entity tags, and other similar technological means (collectively, “Cookies”) on our Services to help us collection information through technological means. These technological tools may track or collect information such as: (i) IP addresses; (ii) the type of web browser and operating system used; (iii) the pages of the Services visited; (iv) the URL that referred you to the Services; (v) the aspects of the Services you use; and (vi) information about your device.</p>

        <p>We may use Cookies for several reasons:</p>
        <ul>
          <li>to improve functionality and performance of the Services, including tailoring the Services to increase relevancy of content displayed to you;</li>
          <li>to provide you with the Services;</li>
          <li>to facilitate your transactions while using the Services;</li>
          <li>to authenticate Users;</li>
          <li>to provide us with insights on how users use the Services;</li>
          <li>to remember your settings and preferences; and</li>
          <li>to deliver relevant advertisements to you based on your interests, preferences and activities.</li>
        </ul>

        <p>Cookies also help to avoid delivering the same advertisements to you too many times and measure the usefulness of advertisements you have been delivered. Information gathered by Cookies may be shared with third parties, including advertisers. This means that sometimes you’ll see the Services advertised elsewhere on the internet.</p>

        <p>We obtain your consent to Cookies by providing you with transparent information in this Privacy Policy and providing you with the opportunity to make your choice. You have the right to object to the use of Cookies. Regular cookies may generally be disabled or removed by tools that are available as part of most commercial browsers and in some, but not all, instances can be blocked in the future by selecting certain settings. Each browser you use will need to be set separately, and different browsers offer different functionality and options in this regard. Also, these tools may not be effective in relation to Flash cookies or HTML5 cookies. For information on disabling Flash cookies go to Adobe’s website (www.adobe.com). Please be aware that if you disable or remove these Cookies some parts of the Services will not work and that when you revisit the Services your ability to limit Cookies is subject to your browser settings and limitations. You can also find out more information about managing, disabling, and deleting Cookies at <a>www.allaboutcookies.org</a>.</p>

        <h4>How We Use and Disclose Information Collected from You</h4>
        <p>The information we collect from you may be used by us for the purposes for which it was collected, as provided in this Privacy Policy or for other purposes that are disclosed to you and to which you consent. We may use information collected from you as follows:</p>
        <ul>
          <li>to deliver our Services to you;</li>
          <li>to provide customer support;</li>
          <li>to register your Account on the Platform;</li>
          <li>to verify and authenticate your Account information;</li>
          <li>to verify your legal age and other eligibility to use the Services</li>
          <li>to supply you with requested goods, products or services;</li>
          <li>to send you informational, administrative, or promotional communications if you explicitly consent to receive these communications;</li>
          <li>to communicate with you and to enable other users to communicate with you;</li>
          <li>to respond to your inquires and provide you with customer support;</li>
          <li>to increase the security and safety of the Services and users;</li>
          <li>to carry out and facilitate the Games and entertainment;</li>
          <li>to serve you relevant advertisements and content;</li>
          <li>to collect and disburse payments;</li>
          <li>to perform analytics on the Services;</li>
          <li>for any other purposes that are disclosed to you and to which you consent;</li>
          <li>to process your Contest entries; and</li>
          <li>for any purpose required by law.</li>
        </ul>

        <p>Each time you enter a VIP Room, we may publicly disclose on our website and app that you have entered such VIP Room, and this may include our sharing your username and profile picture with the public. If you post a comment on the Platforms, the information that you post, including any personal information that you post, may be available generally to the public.</p>

        <p>We also combine, analyze, process, and store information we collect from you for the purposes of facilitating and improving the Services. We may transfer information we collect from you to third party service providers that assist us with carrying out any of these purposes.</p>

        <p>We work with payment services providers to collect payments and disburse funds from and to users of the Services. As a result, we may share your Personal Information and other payment information with third-party payment service providers to the extent necessary to make such payment collections and fund disbursements. The exact Personal Information collected varies depending on the payment method but will include information such as: name, date of birth, card type, expiration data, certain digits of your card number, postal code, mobile phone number and details of your transaction history.</p>

        <p>We may share certain aggregated, non-personally identifying information with others about how our users, collectively, use the Services.</p>

        <p>We reserve the right to transfer Personal Information to a third party in the event that we merge with or are acquired by a third party, or as part of the negotiations leading up to such merger or acquisition. We also may disclose your Personal Information for any other purpose permitted by law or to which you consent.</p>

        <p>We may also disclose your Personal Information for legal compliance purposes, to cooperate with or carry-out investigations, and in compliance with any court order or subpoena.</p>

        <h4>How We Protect Personal Information</h4>
        <p>The security of your Personal Information is important to us. We are committed to ensuring your Personal Information is protected and will use industry-standard security measures, including Secure Socket Layer (SSL) technology, to do so. Personal Information may only be accessed by persons within our organization who require such access to provide you with the services indicated above. Financial transaction information is kept but anonymized. All personal information is stored in a password secured database inside a VPC (Virtual Private Cloud).</p>

        <p>No method of transmission, or method of electronic storage, is 100 percent secure. Therefore, we cannot guarantee its absolute security. In the event of a data breach that affects your Personal Information, we will act promptly to mitigate the impact of a breach and notify any affected users without undue delay.</p>

        <h4>Storage and Processing of Information</h4>
        <p>We keep track of Personal Information by storing it in a relational database, with all Personal Information tied to specific user records.</p>

        <p>Information collected through your use of the Services may be processed or stored in the United States, Canada, Europe or any other country in which We maintain facilities. We may transfer information that we collect about You, including personal information, to affiliated entities or to other third parties across borders and from your country of jurisdiction to other jurisdictions throughout the world.</p>

        <p>We Store Personal information for as long as necessary in order to provide the Services and fulfill the purposes discussed above. Please note that in some cases means that such Personal Information may be retained by Us indefinitely as long as you have an account with us. You may also contact us at any time to delete your Personal Information, including any account information you have submitted to us, as set out below in this agreement.</p>

        <h4>Third-Party Collection of Information</h4>
        <p>This Privacy Policy does not apply to applications, technologies or websites that are owned by and/or operated by other parties. The relevant third party’s terms of use, privacy policy, permissions, notices and choices should be reviewed by yourself regarding their collection, storage and sharing practices since they may be different from ours.</p>

        <h4>Do Not Track</h4>
        <p>Do Not Track is a privacy option that people can set in certain web browsers. Do Not Track is a way for individuals to inform websites and services that they do not want certain information about their webpage visits collected over time and across websites or other online services. However, we do not recognize or respond to Do Not Track requests and we have no special monitoring services to identify which browsers are using Do Not Track options and which do not.</p>

        <h4>Your Rights</h4>
        <p>As a user of our Services, you have the following rights as they relate to Personal Information:</p>
        <ul>
          <li>the right to know what Personal Information about you is collected;</li>
          <li>the right to request that we disclose certain information to you about our collection and use of your personal information over the past twelve (12) months;</li>
          <li>the right to request that we delete any of your personal information that we collected from you and retained (subject to certain exceptions);</li>
          <li>the right to know whether and to whom your Personal Information is sold and/or shared, and you have the right to opt out of having your Personal Information sold;</li>
          <li>the right to not to be charged a different price or receive different services where exercising the other rights described above (subject to certain exceptions).</li>
        </ul>

        <h4>Accessing Your Personal Information</h4>
        <p>By accessing their user profiles on the Platform, users can access and control certain information we may collect. Personal information accessible through user profile pages includes username, email address, profile picture, region/location, integration preferences, connected accounts, opt-in/out of marketing and contact preferences.</p>

        <p>You may also request access to Personal Information by submitting a support request—accessible through the web portal or by direct request—using the or by contacting our privacy officer by email at <a>info@livechance.com</a> or by telephone at <a>+1 (201) 255-7997‬</a>. Once we receive and confirm your request, we will disclose to you:</p>
        <ul>
          <li>The categories of personal information we collected about you.</li>
          <li>The categories of sources for the personal information we collected about you.</li>
          <li>Our business or commercial purpose for collecting or selling that personal information.</li>
          <li>The categories of third parties with whom we share that personal information.</li>
          <li>The specific pieces of personal information we collected about you (also called a data portability request).</li>
          <li>If we disclose your Personal Information for business purposes, the Personal Information categories that each category of recipient obtains.</li>
        </ul>

        <h4>Deletion of Personal Information</h4>
        <p>If you would like to cancel your account or delete your Personal Information, you may do so in your user profile. You may also request that we delete your Personal Information by submitting a support request or by contacting our privacy officer at <a>info@livechance.com</a> or by telephone at <a>+1 (201) 255-7997</a>. Once we receive and confirm your request, we will delete (and direct our service providers to delete) your Personal Information from our records, unless an exception applies.</p>

        <p>We may deny your deletion request if retaining the information is necessary for us or our service providers to:</p>
        <ul>
          <li>complete the transaction for which we collected the personal information, provide a good or service that you requested, take actions reasonably anticipated within the context of our ongoing business relationship with you, or otherwise perform our contract with you;</li>
          <li>detect security incidents, protect against malicious, deceptive, fraudulent or illegal activity or prosecute those responsible for such activities;</li>
          <li>debug products to identify and repair errors that impair existing intended functionality;</li>
          <li>exercise free speech, ensure the right of another consumer to exercise their free speech rights or exercise another right provided for by law;</li>
          <li>comply with the California Electronic Communications Privacy Act (Cal. Penal Code § 1546 seq.);</li>
          <li>engage in public or peer-reviewed scientific, historical, or statistical research in the public interest that adheres to all other applicable ethics and privacy laws, when the information's deletion may likely render impossible or seriously impair the research's achievement, if you previously provided informed consent;</li>
          <li>enable solely internal uses that are reasonably aligned with consumer expectations based on your relationship with us;</li>
          <li>comply with a legal obligation; or</li>
          <li>make other internal and lawful uses of that information that are compatible with the context in which you provided it.</li>
        </ul>

        <h4>Opting Out</h4>
        <p>You can opt out all marketing communications by (i) clicking the “Unsubscribe” link at the bottom of emails, or (ii) changing your account settings on the platform. It may take up to 10 days before we are able to process your opt-out request. Once we have processed the request, you will not receive any more marketing communications unless you opt back in.</p>

        <h4>Unregistered Users</h4>
        <p>If we process your Personal Information and you do not have an account, then you may, subject to applicable law, access, update, alter, delete, or object to the processing of your personal information by contacting us by email at <a>info@livechance.com</a> or by telephone at <a>+1 (201) 255-7997</a>.</p>

        <h4>Response Timing and Format</h4>
        <p>We endeavor to respond to requests within forty-five (45) days of its receipt. If we require more time (up to 90 days), we will inform you of the reason and extension period in writing. If you have an account with us, we will deliver our written response to that account. If you do not have an account with us, we will deliver our written response by mail or electronically, at your option. Any disclosures we provide will only cover the twelve (12)-month period preceding the verifiable consumer request's receipt. The response we provide will also explain the reasons we cannot comply with a request, if applicable. For data portability requests, we will select a format to provide your personal information that is readily useable and should allow you to transmit the information from one entity to another entity without hindrance.</p>

        <p>We do not charge a fee to process or respond to your verifiable consumer request unless it is excessive, repetitive or manifestly unfounded. If we determine that the request warrants a fee, we will tell you why we made that decision and provide you with a cost estimate before completing your request.</p>

        <h4>Age Restriction</h4>
        <p>The Services are not aimed at individuals under 21 years old. If you are under 21 years of age, then please do not use or access the Services at any time or in any manner. By using the Services, you confirm that you are at least 21 years old.</p>

        <p>We do not knowingly collect or maintain personal information from people under 18 years old. If we learn that personal information of people under 18 years old has been collected on or through the Services, we will take appropriate steps to delete this information.</p>

        <p>If you are the parent or legal guardian of a child under 18 years old who has provided us Personal Information, please contact us at the address below.</p>

        <h4>Changes to the Privacy Policy</h4>
        <p>Although most changes are likely to be minor, we may change the Privacy Policy from time to time. We will reflect any such modifications to the Privacy Policy on our Services. Your continued use of the Services after any such changes constitutes your acceptance of the Privacy Policy, as revised. Such revisions will be effective thirty days after their posting. We will provide notification to users of material changes to the Privacy Policy through the Platform at least thirty (30) days prior to the change taking effect by posting a notice on the home pages or sending an email to the primary email address specified in your Account.</p>

        <h4>How to Contact Us</h4>
        <p>If you have any questions regarding this Privacy Policy, wish to access your information, or have any concerns about the same please contact our Privacy Officer or.</p>

        <p>We will respond promptly - within forty-five (45) days at the latest.</p>

        <p>Our privacy officer/data protection officer is Gregory Brunck and can be reached at:</p>

        <p>Email: <a>info@livechance.com</a>.</p>

        <p>Telephone: <a>+1 (201) 255-7997</a></p>
      </div>
    </CommonModal>
  )
}

export default PrivacyPolicyModal
