import type {
  LanguageCode,
  RiskLevel,
  SessionLifecycleState,
  SignalType,
  UncertaintyReason,
} from "./types";

export const LANGUAGE_OPTIONS: { code: LanguageCode; label: string; nativeLabel: string }[] = [
  { code: "en-IN", label: "English (India)", nativeLabel: "English (India)" },
  { code: "hi-IN", label: "Hindi", nativeLabel: "हिन्दी" },
  { code: "kn-IN", label: "Kannada", nativeLabel: "ಕನ್ನಡ" },
];

export interface UiCopy {
  appTitle: string;
  tagline: string;
  nav: {
    home: string;
    session: string;
    sample: string;
    ask: string;
    contact: string;
    help: string;
  };
  voiceToggle: {
    on: string;
    off: string;
  };
  home: {
    headline: string;
    description: string;
    startProtection: string;
    trySample: string;
    consentTitle: string;
    consentBullets: string[];
    limitationNote: string;
    systemStatus: string;
  };
  session: {
    liveTitle: string;
    sampleTitle: string;
    syntheticBadge: string;
    startMic: string;
    pause: string;
    resume: string;
    stop: string;
    replayVoice: string;
    transcriptTitle: string;
    transcriptEmpty: string;
    uncertainSegment: string;
    silenceHint: string;
    permissionDenied: string;
    speechFallbackHint: string;
    manualLabel: string;
    manualPlaceholder: string;
    manualSubmit: string;
    sampleSelectLabel: string;
    samplePlayNext: string;
    sampleReset: string;
    summaryTitle: string;
    summarySignals: string;
    confirmationTitle: string;
    confirmationYes: string;
    confirmationNo: string;
    micLevelLabel: string;
  };
  risk: {
    heading: string;
    evidenceLabel: string;
    actionLabel: string;
    lowNotice: string;
    noAssessmentYet: string;
  };
  ask: {
    title: string;
    subtitle: string;
    micAsk: string;
    micListening: string;
    placeholder: string;
    submit: string;
    quickTitle: string;
    quickQuestions: string[];
    answerTitle: string;
    contextNote: string;
  };
  contact: {
    title: string;
    subtitle: string;
    nameLabel: string;
    namePlaceholder: string;
    channelLabel: string;
    previewButton: string;
    previewTitle: string;
    confirmButton: string;
    cancelButton: string;
    previewOnlyNotice: string;
    sentNotice: string;
    needsSession: string;
  };
  help: {
    title: string;
    stepsTitle: string;
    steps: string[];
    verifyTitle: string;
    verifyPoints: string[];
    helplineTitle: string;
    helplineBody: string;
    helplineNumber: string;
    portalLabel: string;
    disclaimer: string;
  };
  states: Record<SessionLifecycleState, string>;
  riskLevels: Record<RiskLevel, string>;
  signals: Record<SignalType, string>;
  uncertainty: Record<UncertaintyReason, string>;
}

export const UI_COPY: Record<LanguageCode, UiCopy> = {
  "en-IN": {
    appTitle: "Kavach",
    tagline: "Voice-first scam intervention assistant",
    nav: {
      home: "Overview",
      session: "Live Session",
      sample: "Sample Call",
      ask: "Ask Kavach",
      contact: "Trusted Contact",
      help: "Safety & 1930",
    },
    voiceToggle: {
      on: "Spoken guidance: On",
      off: "Spoken guidance: Muted",
    },
    home: {
      headline: "Stay calm and verify suspicious phone calls in real time.",
      description:
        "Kavach listens only after you grant microphone permission and start a session. It spots common scam pressure tactics, explains why a request is risky, and gives simple spoken guidance.",
      startProtection: "Start Protection",
      trySample: "Try Sample Call",
      consentTitle: "How your privacy and consent are protected",
      consentBullets: [
        "Microphone audio is captured only during a visible, user-started session and stops immediately when you press Stop.",
        "Kavach never asks you to speak or enter an OTP, PIN, password, CVV, or bank details.",
        "Raw audio is not stored, and transcripts are not saved by default.",
      ],
      limitationNote:
        "Browser boundary: Web apps cannot monitor cellular phone calls silently in the background. Put the call on speakerphone before pressing Start Protection, or test with a labelled Sample Call.",
      systemStatus: "Backend status",
    },
    session: {
      liveTitle: "Consent-Based Listening Session",
      sampleTitle: "Sample Call Practice",
      syntheticBadge: "Synthetic Sample Scenario — Demo Only (Not a Live Phone Call)",
      startMic: "Start Microphone",
      pause: "Pause",
      resume: "Resume",
      stop: "Stop Session",
      replayVoice: "Speak guidance",
      transcriptTitle: "Conversation Transcript",
      transcriptEmpty: "No speech captured yet. Speak near the microphone or submit a phrase below.",
      uncertainSegment: "Uncertain recognition",
      silenceHint: "No speech detected yet. Keep the caller on speakerphone near your microphone.",
      permissionDenied:
        "Microphone access was denied. Enable microphone permission in your browser settings, use the phrase input below, or switch to Try Sample Call.",
      speechFallbackHint:
        "Browser speech recognition is active for live speech. You can also type or correct a heard phrase below.",
      manualLabel: "Enter or correct what the caller said",
      manualPlaceholder: "Example: Do not disconnect. Share the OTP to verify your account.",
      manualSubmit: "Analyze Phrase",
      sampleSelectLabel: "Choose a synthetic sample call",
      samplePlayNext: "Play Next Turn",
      sampleReset: "Restart Sample",
      summaryTitle: "Session Stopped",
      summarySignals: "Warning signals spotted",
      confirmationTitle: "Please confirm what you heard",
      confirmationYes: "Yes, caller asked this",
      confirmationNo: "No, false match",
      micLevelLabel: "Microphone activity",
    },
    risk: {
      heading: "Risk Assessment",
      evidenceLabel: "Detected phrase",
      actionLabel: "Recommended safe action",
      lowNotice: "No known warning sign found in this conversation. Low risk does not mean safe.",
      noAssessmentYet: "Start a session or run a sample turn to see risk explanation here.",
    },
    ask: {
      title: "Ask Kavach",
      subtitle: "Ask a question by voice or text about what the caller is asking.",
      micAsk: "Ask by Voice",
      micListening: "Listening for your question...",
      placeholder: "Ask a question, for example: Why are they asking for my OTP?",
      submit: "Get Guidance",
      quickTitle: "Common questions",
      quickQuestions: [
        "Why are they asking for my OTP?",
        "They say they are from the police. What should I do?",
        "They are asking me to install an app. Is that safe?",
        "I already sent money. What should I do now?",
      ],
      answerTitle: "Kavach Guidance",
      contextNote: "Using detected warning signals from your active or recent session.",
    },
    contact: {
      title: "Trusted Contact Alert",
      subtitle: "Review the exact message before sending. Nothing is sent without your confirmation.",
      nameLabel: "Trusted contact name",
      namePlaceholder: "Example: Asha",
      channelLabel: "Channel",
      previewButton: "Preview Alert Message",
      previewTitle: "Confirm before sending",
      confirmButton: "Confirm & Send",
      cancelButton: "Cancel",
      previewOnlyNotice: "Preview only — not sent (no live messaging provider is configured).",
      sentNotice: "Alert accepted by configured messaging provider.",
      needsSession: "Start Protection or run a Sample Call first so Kavach has a session summary to preview.",
    },
    help: {
      title: "Safety Steps & Official Reporting",
      stepsTitle: "What to do on a suspicious call",
      steps: [
        "Stop talking and hang up immediately if pressured not to disconnect.",
        "Never share an OTP, PIN, CVV, password, or approve a UPI collect request.",
        "Never install screen-sharing apps such as AnyDesk, TeamViewer, or QuickSupport.",
        "Call a trusted family member or your bank using the official number on your card or passbook.",
      ],
      verifyTitle: "Independent verification checklist",
      verifyPoints: [
        "Real police and courts do not conduct digital arrests or ask for verification transfers on calls.",
        "Real banks never ask for your OTP or remote access to unblock KYC.",
      ],
      helplineTitle: "Report Financial Cyber Fraud in India",
      helplineBody:
        "If money has been debited or banking credentials were shared, contact the official National Cyber Crime Helpline immediately.",
      helplineNumber: "1930",
      portalLabel: "National Cyber Crime Reporting Portal (cybercrime.gov.in)",
      disclaimer: "Kavach provides guidance only and does not file police or cyber-crime reports on your behalf.",
    },
    states: {
      not_listening: "Not listening",
      requesting_permission: "Requesting mic permission",
      listening: "Listening",
      processing: "Processing",
      paused: "Paused",
      stopped: "Stopped",
    },
    riskLevels: {
      low: "Low",
      medium: "Medium",
      high: "High",
      unable_to_assess: "Unable to assess",
    },
    signals: {
      otp_request: "OTP / PIN / Password Request",
      money_transfer: "Money / UPI Payment Pressure",
      remote_access: "Remote-Access App Instruction",
      threat: "Threat / Intimidation",
      impersonation: "Authority Impersonation",
      secrecy: "Secrecy / Do Not Disconnect",
    },
    uncertainty: {
      low_transcription_confidence: "Speech recognition confidence was too low to decide safely.",
      insufficient_audio: "Speech segment was too short to assess context.",
      unsupported_language: "Selected language is not supported.",
      analysis_failed: "Analysis service failed or timed out.",
      empty_transcript: "No clear speech text was detected.",
    },
  },
  "hi-IN": {
    appTitle: "कवच (Kavach)",
    tagline: "आवाज-आधारित स्कैम सुरक्षा सहायक",
    nav: {
      home: "अवलोकन",
      session: "लाइव सत्र",
      sample: "सैंपल कॉल",
      ask: "कवच से पूछें",
      contact: "विश्वसनीय संपर्क",
      help: "सुरक्षा और 1930",
    },
    voiceToggle: {
      on: "आवाज मार्गदर्शन: चालू",
      off: "आवाज मार्गदर्शन: बंद",
    },
    home: {
      headline: "संदिग्ध फोन कॉल पर शांत रहें और तुरंत सही जांच करें।",
      description:
        "कवच केवल आपकी अनुमति और सत्र शुरू करने के बाद ही सुनता है। यह ठगी के दबाव को पहचानता है, कारण समझाता है और सरल भाषा में सुरक्षित कदम बताता है।",
      startProtection: "सुरक्षा शुरू करें",
      trySample: "सैंपल कॉल आजमाएं",
      consentTitle: "आपकी गोपनीयता और सहमति की सुरक्षा",
      consentBullets: [
        "माइक्रोफोन केवल आपके द्वारा शुरू किए गए सत्र के दौरान चलता है और Stop दबाते ही बंद हो जाता है।",
        "कवच कभी भी आपसे OTP, PIN, पासवर्ड, CVV या बैंक विवरण नहीं मांगता।",
        "कच्चा ऑडियो सेव नहीं होता और ट्रांसक्रिप्ट डिफ़ॉल्ट रूप से स्टोर नहीं होता।",
      ],
      limitationNote:
        "ब्राउज़र सीमा: कोई वेब ऐप सामान्य मोबाइल कॉल को चुपचाप नहीं सुन सकता। सुरक्षा शुरू करने से पहले कॉल को स्पीकरफोन पर रखें या सैंपल कॉल चलाएं।",
      systemStatus: "बैकएंड स्थिति",
    },
    session: {
      liveTitle: "सहमति-आधारित सुनने का सत्र",
      sampleTitle: "सैंपल कॉल अभ्यास",
      syntheticBadge: "सिंथेटिक सैंपल परिदृश्य — केवल डेमो (असली कॉल नहीं)",
      startMic: "माइक्रोफोन शुरू करें",
      pause: "रोकें",
      resume: "फिर शुरू करें",
      stop: "सत्र बंद करें",
      replayVoice: "आवाज में सुनें",
      transcriptTitle: "बातचीत का ट्रांसक्रिप्ट",
      transcriptEmpty: "अभी कोई आवाज दर्ज नहीं हुई है। माइक्रोफोन के पास बोलें या नीचे वाक्य लिखें।",
      uncertainSegment: "अस्पष्ट पहचान",
      silenceHint: "अभी कोई आवाज नहीं मिली। कॉल को स्पीकर पर रखकर माइक्रोफोन के पास रखें।",
      permissionDenied:
        "माइक्रोफोन की अनुमति नहीं मिली। ब्राउज़र सेटिंग से अनुमति दें, नीचे वाक्य लिखें या सैंपल कॉल आजमाएं।",
      speechFallbackHint:
        "लाइव बातचीत के लिए ब्राउज़र स्पीच रिकग्निशन सक्रिय है। आप नीचे वाक्य लिखकर सुधार भी सकते हैं।",
      manualLabel: "कॉलर ने जो कहा उसे लिखें या सुधारें",
      manualPlaceholder: "उदाहरण: कॉल मत काटो, खाता जांचने के लिए OTP बताओ।",
      manualSubmit: "वाक्य जांचें",
      sampleSelectLabel: "सिंथेटिक सैंपल कॉल चुनें",
      samplePlayNext: "अगला संवाद चलाएं",
      sampleReset: "सैंपल फिर शुरू करें",
      summaryTitle: "सत्र समाप्त",
      summarySignals: "मिले चेतावनी संकेत",
      confirmationTitle: "कृपया पुष्टि करें कि आपने क्या सुना",
      confirmationYes: "हां, कॉलर ने यही कहा",
      confirmationNo: "नहीं, गलत पहचान",
      micLevelLabel: "माइक्रोफोन स्तर",
    },
    risk: {
      heading: "जोखिम आकलन",
      evidenceLabel: "पहचाना गया वाक्य",
      actionLabel: "अगला सुरक्षित कदम",
      lowNotice: "इस बातचीत में कोई ज्ञात चेतावनी संकेत नहीं मिला। कम जोखिम का मतलब सुरक्षित होना नहीं है।",
      noAssessmentYet: "जोखिम आकलन देखने के लिए सत्र शुरू करें या सैंपल संवाद चलाएं।",
    },
    ask: {
      title: "कवच से पूछें",
      subtitle: "कॉलर की मांग के बारे में बोलकर या लिखकर सवाल पूछें।",
      micAsk: "बोलकर पूछें",
      micListening: "आपका सवाल सुना जा रहा है...",
      placeholder: "सवाल लिखें, जैसे: वे मेरा OTP क्यों मांग रहे हैं?",
      submit: "सलाह पाएं",
      quickTitle: "आम सवाल",
      quickQuestions: [
        "वे मेरा OTP क्यों मांग रहे हैं?",
        "वे पुलिस से बोलने का दावा कर रहे हैं। मुझे क्या करना चाहिए?",
        "वे एक ऐप इंस्टॉल करने को कह रहे हैं। क्या यह सुरक्षित है?",
        "मैंने पैसे भेज दिए हैं। अब मुझे क्या करना चाहिए?",
      ],
      answerTitle: "कवच सलाह",
      contextNote: "सत्र में मिले चेतावनी संकेतों के आधार पर उत्तर दिया जा रहा है।",
    },
    contact: {
      title: "विश्वसनीय संपर्क अलर्ट",
      subtitle: "भेजने से पहले पूरा संदेश देखें। आपकी अंतिम पुष्टि के बिना कुछ नहीं भेजा जाता।",
      nameLabel: "विश्वसनीय व्यक्ति का नाम",
      namePlaceholder: "उदाहरण: आशा",
      channelLabel: "माध्यम",
      previewButton: "संदेश प्रीव्यू देखें",
      previewTitle: "भेजने से पहले पुष्टि करें",
      confirmButton: "पुष्टि करें और भेजें",
      cancelButton: "रद्द करें",
      previewOnlyNotice: "Preview only — not sent (केवल प्रीव्यू — कोई लाइव मैसेजिंग सेवा जुड़ी नहीं है)।",
      sentNotice: "कॉन्फ़िगर की गई सेवा द्वारा संदेश स्वीकार किया गया।",
      needsSession: "संदेश प्रीव्यू बनाने के लिए पहले सुरक्षा सत्र या सैंपल कॉल शुरू करें।",
    },
    help: {
      title: "सुरक्षा कदम और आधिकारिक रिपोर्टिंग",
      stepsTitle: "संदिग्ध कॉल आने पर क्या करें",
      steps: [
        "यदि कॉल न काटने का दबाव हो, तो तुरंत कॉल काट दें।",
        "कभी भी OTP, PIN, CVV, पासवर्ड न बताएं और न ही UPI रिक्वेस्ट मंजूर करें।",
        "AnyDesk, TeamViewer या QuickSupport जैसे स्क्रीन-शेयरिंग ऐप इंस्टॉल न करें।",
        "परिवार के किसी सदस्य या पासबुक/कार्ड पर लिखे आधिकारिक बैंक नंबर पर कॉल करें।",
      ],
      verifyTitle: "स्वतंत्र जांच के नियम",
      verifyPoints: [
        "असली पुलिस या अदालत फोन पर डिजिटल अरेस्ट या पैसे की मांग नहीं करती।",
        "असली बैंक KYC के लिए कभी भी OTP या स्क्रीन एक्सेस नहीं मांगता।",
      ],
      helplineTitle: "भारत में वित्तीय साइबर ठगी की रिपोर्ट करें",
      helplineBody:
        "यदि पैसे कट गए हैं या बैंक जानकारी साझा हो गई है, तो तुरंत राष्ट्रीय साइबर हेल्पलाइन पर संपर्क करें।",
      helplineNumber: "1930",
      portalLabel: "राष्ट्रीय साइबर क्राइम रिपोर्टिंग पोर्टल (cybercrime.gov.in)",
      disclaimer: "कवच केवल मार्गदर्शन देता है और आपकी ओर से कोई रिपोर्ट दर्ज नहीं करता।",
    },
    states: {
      not_listening: "सुन नहीं रहा",
      requesting_permission: "माइक अनुमति मांगी जा रही है",
      listening: "सुन रहा है",
      processing: "जांच हो रही है",
      paused: "रुका हुआ",
      stopped: "बंद",
    },
    riskLevels: {
      low: "कम",
      medium: "मध्यम",
      high: "उच्च",
      unable_to_assess: "आकलन संभव नहीं",
    },
    signals: {
      otp_request: "OTP / PIN / पासवर्ड की मांग",
      money_transfer: "पैसे या UPI भुगतान का दबाव",
      remote_access: "रिमोट-एक्सेस ऐप का निर्देश",
      threat: "धमकी या डर दिखाना",
      impersonation: "अधिकारी बनकर बात करना",
      secrecy: "गोपनीयता / कॉल न काटने का दबाव",
    },
    uncertainty: {
      low_transcription_confidence: "आवाज स्पष्ट न होने से सुरक्षित निर्णय नहीं हो सका।",
      insufficient_audio: "संदर्भ समझने के लिए वाक्य बहुत छोटा था।",
      unsupported_language: "चुनी गई भाषा समर्थित नहीं है।",
      analysis_failed: "विश्लेषण सेवा विफल रही या समय समाप्त हुआ।",
      empty_transcript: "कोई स्पष्ट वाक्य नहीं मिला।",
    },
  },
  "kn-IN": {
    appTitle: "ಕವಚ್ (Kavach)",
    tagline: "ಧ್ವನಿ-ಆಧಾರಿತ ವಂಚನೆ ತಡೆ ಸಹಾಯಕ",
    nav: {
      home: "ಅವಲೋಕನ",
      session: "ಲೈವ್ ಸೆಷನ್",
      sample: "ಮಾದರಿ ಕರೆ",
      ask: "ಕವಚ್‌ಗೆ ಕೇಳಿ",
      contact: "ನಂಬಿಕಸ್ಥ ಸಂಪರ್ಕ",
      help: "ಸುರಕ್ಷತೆ ಮತ್ತು 1930",
    },
    voiceToggle: {
      on: "ಧ್ವನಿ ಮಾರ್ಗದರ್ಶನ: ಚಾಲಿತ",
      off: "ಧ್ವನಿ ಮಾರ್ಗದರ್ಶನ: ಮ್ಯೂಟ್",
    },
    home: {
      headline: "ಸಂಶಯಾಸ್ಪದ ಕರೆಗಳಲ್ಲಿ ಶಾಂತವಾಗಿರಿ ಮತ್ತು ತಕ್ಷಣ ಪರಿಶೀಲಿಸಿ.",
      description:
        "ನೀವು ಅನುಮತಿ ನೀಡಿ ಸೆಷನ್ ಪ್ರಾರಂಭಿಸಿದ ನಂತರ ಮಾತ್ರ ಕವಚ್ ಆಲಿಸುತ್ತದೆ. ಇದು ವಂಚನೆಯ ಒತ್ತಡದ ತಂತ್ರಗಳನ್ನು ಗುರುತಿಸಿ, ಸರಳ ಕನ್ನಡದಲ್ಲಿ ಸುರಕ್ಷಿತ ಮಾರ್ಗದರ್ಶನ ನೀಡುತ್ತದೆ.",
      startProtection: "ರಕ್ಷಣೆ ಪ್ರಾರಂಭಿಸಿ",
      trySample: "ಮಾದರಿ ಕರೆ ಪ್ರಯತ್ನಿಸಿ",
      consentTitle: "ನಿಮ್ಮ ಗೌಪ್ಯತೆ ಮತ್ತು ಒಪ್ಪಿಗೆಯ ರಕ್ಷಣೆ",
      consentBullets: [
        "ನೀವು ಪ್ರಾರಂಭಿಸಿದ ಸೆಷನ್ ಸಮಯದಲ್ಲಿ ಮಾತ್ರ ಮೈಕ್ರೋಫೋನ್ ಆಲಿಸುತ್ತದೆ ಮತ್ತು Stop ಒತ್ತಿದ ತಕ್ಷಣ ನಿಲ್ಲುತ್ತದೆ.",
        "ಕವಚ್ ಎಂದಿಗೂ ನಿಮ್ಮ OTP, PIN, ಪಾಸ್‌ವರ್ಡ್, CVV ಅಥವಾ ಬ್ಯಾಂಕ್ ವಿವರಗಳನ್ನು ಕೇಳುವುದಿಲ್ಲ.",
        "ಕಚ್ಚಾ ಆಡಿಯೋ ಸಂಗ್ರಹಿಸಲಾಗುವುದಿಲ್ಲ ಮತ್ತು ಸಂಭಾಷಣೆಗಳನ್ನು ಡಿಫಾಲ್ಟ್ ಆಗಿ ಉಳಿಸಲಾಗುವುದಿಲ್ಲ.",
      ],
      limitationNote:
        "ಬ್ರೌಸರ್ ಮಿತಿ: ವೆಬ್ ಆಪ್‌ಗಳು ಸಾಮಾನ್ಯ ಮೊಬೈಲ್ ಕರೆಗಳನ್ನು ಹಿನ್ನೆಲೆಯಲ್ಲಿ ಕೇಳಲು ಸಾಧ್ಯವಿಲ್ಲ. ಕರೆಯನ್ನು ಸ್ಪೀಕರ್‌ಫೋನ್‌ನಲ್ಲಿಟ್ಟು ಪ್ರಾರಂಭಿಸಿ ಅಥವಾ ಮಾದರಿ ಕರೆ ಬಳಸಿ.",
      systemStatus: "ಬ್ಯಾಕೆಂಡ್ ಸ್ಥಿತಿ",
    },
    session: {
      liveTitle: "ಒಪ್ಪಿಗೆ-ಆಧಾರಿತ ಆಲಿಸುವ ಸೆಷನ್",
      sampleTitle: "ಮಾದರಿ ಕರೆ ಅಭ್ಯಾಸ",
      syntheticBadge: "ಕೃತಕ ಮಾದರಿ ಸನ್ನಿವೇಶ — ಡೆಮೊ ಮಾತ್ರ (ನಿಜವಾದ ಕರೆಯಲ್ಲ)",
      startMic: "ಮೈಕ್ರೋಫೋನ್ ಪ್ರಾರಂಭಿಸಿ",
      pause: "ವಿರಾಮ",
      resume: "ಮುಂದುವರಿಸಿ",
      stop: "ಸೆಷನ್ ನಿಲ್ಲಿಸಿ",
      replayVoice: "ಧ್ವನಿಯಲ್ಲಿ ಕೇಳಿ",
      transcriptTitle: "ಸಂಭಾಷಣೆಯ ಪಠ್ಯ",
      transcriptEmpty: "ಇನ್ನೂ ಯಾವುದೇ ಮಾತು ದಾಖಲಾಗಿಲ್ಲ. ಮೈಕ್ರೋಫೋನ್ ಹತ್ತಿರ ಮಾತನಾಡಿ ಅಥವಾ ಕೆಳಗೆ ವಾಕ್ಯ ಬರೆಯಿರಿ.",
      uncertainSegment: "ಅಸ್ಪಷ್ಟ ಗುರುತಿಸುವಿಕೆ",
      silenceHint: "ಇನ್ನೂ ಯಾವುದೇ ಧ್ವನಿ ಕಂಡುಬಂದಿಲ್ಲ. ಕರೆಯನ್ನು ಸ್ಪೀಕರ್‌ನಲ್ಲಿಟ್ಟು ಮೈಕ್ರೋಫೋನ್ ಹತ್ತಿರ ಇಡಿ.",
      permissionDenied:
        "ಮೈಕ್ರೋಫೋನ್ ಅನುಮತಿ ನಿರಾಕರಿಸಲಾಗಿದೆ. ಬ್ರೌಸರ್ ಸೆಟ್ಟಿಂಗ್‌ಗಳಲ್ಲಿ ಅನುಮತಿ ನೀಡಿ, ಕೆಳಗಿನ ಬಾಕ್ಸ್ ಬಳಸಿ ಅಥವಾ ಮಾದರಿ ಕರೆ ಆಯ್ಕೆಮಾಡಿ.",
      speechFallbackHint:
        "ನೇರ ಮಾತಿಗಾಗಿ ಬ್ರೌಸರ್ ಧ್ವನಿ ಗುರುತಿಸುವಿಕೆ ಸಕ್ರಿಯವಾಗಿದೆ. ಕೆಳಗೆ ಕೇಳಿದ ವಾಕ್ಯವನ್ನು ಟೈಪ್ ಮಾಡಿ ಪರಿಶೀಲಿಸಬಹುದು.",
      manualLabel: "ಕರೆ ಮಾಡಿದವರು ಹೇಳಿದ್ದನ್ನು ಬರೆಯಿರಿ ಅಥವಾ ಸರಿಪಡಿಸಿ",
      manualPlaceholder: "ಉದಾಹರಣೆ: ಕರೆ ಕಟ್ ಮಾಡಬೇಡಿ. ಖಾತೆ ಪರಿಶೀಲಿಸಲು OTP ಹೇಳಿ.",
      manualSubmit: "ವಾಕ್ಯ ಪರಿಶೀಲಿಸಿ",
      sampleSelectLabel: "ಮಾದರಿ ಕರೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ",
      samplePlayNext: "ಮುಂದಿನ ಸಂಭಾಷಣೆ ಪ್ಲೇ ಮಾಡಿ",
      sampleReset: "ಮಾದರಿ ಮರುಪ್ರಾರಂಭಿಸಿ",
      summaryTitle: "ಸೆಷನ್ ನಿಲ್ಲಿಸಲಾಗಿದೆ",
      summarySignals: "ಕಂಡುಬಂದ ಎಚ್ಚರಿಕೆ ಸೂಚನೆಗಳು",
      confirmationTitle: "ನೀವು ಕೇಳಿದ್ದನ್ನು ದಯವಿಟ್ಟು ದೃಢಪಡಿಸಿ",
      confirmationYes: "ಹೌದು, ಕರೆ ಮಾಡಿದವರು ಕೇಳಿದರು",
      confirmationNo: "ಇಲ್ಲ, ತಪ್ಪು ಗುರುತಿಸುವಿಕೆ",
      micLevelLabel: "ಮೈಕ್ರೋಫೋನ್ ಚಟುವಟಿಕೆ",
    },
    risk: {
      heading: "ಅಪಾಯದ ಮೌಲ್ಯಮಾಪನ",
      evidenceLabel: "ಗುರುತಿಸಿದ ವಾಕ್ಯ",
      actionLabel: "ಸುರಕ್ಷಿತ ಮುಂದಿನ ಕ್ರಮ",
      lowNotice: "ಈ ಸಂಭಾಷಣೆಯಲ್ಲಿ ತಿಳಿದಿರುವ ಅಪಾಯದ ಸೂಚನೆ ಕಂಡುಬಂದಿಲ್ಲ. ಕಡಿಮೆ ಅಪಾಯ ಎಂದರೆ ಸುರಕ್ಷಿತ ಎಂದರ್ಥವಲ್ಲ.",
      noAssessmentYet: "ಮೌಲ್ಯಮಾಪನ ನೋಡಲು ಸೆಷನ್ ಪ್ರಾರಂಭಿಸಿ ಅಥವಾ ಮಾದರಿ ಸಂಭಾಷಣೆ ಚಲಾಯಿಸಿ.",
    },
    ask: {
      title: "ಕವಚ್‌ಗೆ ಕೇಳಿ",
      subtitle: "ಕರೆ ಮಾಡಿದವರು ಕೇಳುತ್ತಿರುವ ವಿಷಯದ ಬಗ್ಗೆ ಧ್ವನಿ ಅಥವಾ ಪಠ್ಯದ ಮೂಲಕ ಪ್ರಶ್ನಿಸಿ.",
      micAsk: "ಧ್ವನಿಯಲ್ಲಿ ಕೇಳಿ",
      micListening: "ನಿಮ್ಮ ಪ್ರಶ್ನೆಯನ್ನು ಆಲಿಸಲಾಗುತ್ತಿದೆ...",
      placeholder: "ಪ್ರಶ್ನೆ ಕೇಳಿ, ಉದಾಹರಣೆ: ಅವರು ನನ್ನ OTP ಏಕೆ ಕೇಳುತ್ತಿದ್ದಾರೆ?",
      submit: "ಮಾರ್ಗದರ್ಶನ ಪಡೆಯಿರಿ",
      quickTitle: "ಸಾಮಾನ್ಯ ಪ್ರಶ್ನೆಗಳು",
      quickQuestions: [
        "ಅವರು ನನ್ನ OTP ಏಕೆ ಕೇಳುತ್ತಿದ್ದಾರೆ?",
        "ತಾವು ಪೊಲೀಸ್ ಇಲಾಖೆಯವರು ಎಂದು ಹೇಳುತ್ತಿದ್ದಾರೆ. ನಾನು ಏನು ಮಾಡಬೇಕು?",
        "ಒಂದು ಆಪ್ ಇನ್‌ಸ್ಟಾಲ್ ಮಾಡಲು ಹೇಳುತ್ತಿದ್ದಾರೆ. ಅದು ಸುರಕ್ಷಿತವೇ?",
        "ನಾನು ಈಗಾಗಲೇ ಹಣ ಕಳುಹಿಸಿದ್ದೇನೆ. ಈಗ ಏನು ಮಾಡಬೇಕು?",
      ],
      answerTitle: "ಕವಚ್ ಮಾರ್ಗದರ್ಶನ",
      contextNote: "ಪ್ರಸ್ತುತ ಅಥವಾ ಇತ್ತೀಚಿನ ಸೆಷನ್‌ನ ಎಚ್ಚರಿಕೆ ಸೂಚನೆಗಳನ್ನು ಆಧರಿಸಿ ಉತ್ತರಿಸಲಾಗುತ್ತಿದೆ.",
    },
    contact: {
      title: "ನಂಬಿಕಸ್ಥ ಸಂಪರ್ಕ ಎಚ್ಚರಿಕೆ",
      subtitle: "ಕಳುಹಿಸುವ ಮೊದಲು ಸಂದೇಶವನ್ನು ಪರಿಶೀಲಿಸಿ. ನಿಮ್ಮ ಅಂತಿಮ ಒಪ್ಪಿಗೆ ಇಲ್ಲದೆ ಏನನ್ನೂ ಕಳುಹಿಸಲಾಗುವುದಿಲ್ಲ.",
      nameLabel: "ನಂಬಿಕಸ್ಥ ವ್ಯಕ್ತಿಯ ಹೆಸರು",
      namePlaceholder: "ಉದಾಹರಣೆ: ಆಶಾ",
      channelLabel: "ಮಾಧ್ಯಮ",
      previewButton: "ಸಂದೇಶ ಪೂರ್ವವೀಕ್ಷಣೆ",
      previewTitle: "ಕಳುಹಿಸುವ ಮೊದಲು ದೃಢಪಡಿಸಿ",
      confirmButton: "ದೃಢಪಡಿಸಿ ಮತ್ತು ಕಳುಹಿಸಿ",
      cancelButton: "ರದ್ದುಮಾಡಿ",
      previewOnlyNotice: "Preview only — not sent (ಪೂರ್ವವೀಕ್ಷಣೆ ಮಾತ್ರ — ಲೈವ್ ಸಂದೇಶ ಸೇವೆ ಸಂಪರ್ಕಗೊಂಡಿಲ್ಲ).",
      sentNotice: "ಸಂದೇಶ ಸೇವೆಯಿಂದ ಎಚ್ಚರಿಕೆ ಸ್ವೀಕರಿಸಲಾಗಿದೆ.",
      needsSession: "ಪೂರ್ವವೀಕ್ಷಣೆಗಾಗಿ ಮೊದಲು ರಕ್ಷಣಾ ಸೆಷನ್ ಅಥವಾ ಮಾದರಿ ಕರೆ ಪ್ರಾರಂಭಿಸಿ.",
    },
    help: {
      title: "ಸುರಕ್ಷತಾ ಕ್ರಮಗಳು ಮತ್ತು ಅಧಿಕೃತ ದೂರು",
      stepsTitle: "ಸಂಶಯಾಸ್ಪದ ಕರೆ ಬಂದಾಗ ಏನು ಮಾಡಬೇಕು",
      steps: [
        "ಕರೆ ಕಟ್ ಮಾಡಬೇಡಿ ಎಂದು ಒತ್ತಾಯಿಸಿದರೆ ತಕ್ಷಣ ಕರೆ ಕಟ್ ಮಾಡಿ.",
        "ಎಂದಿಗೂ OTP, PIN, CVV, ಪಾಸ್‌ವರ್ಡ್ ಹಂಚಿಕೊಳ್ಳಬೇಡಿ ಅಥವಾ UPI ವಿನಂತಿ ಒಪ್ಪಿಕೊಳ್ಳಬೇಡಿ.",
        "AnyDesk, TeamViewer ಅಥವಾ QuickSupport ನಂತಹ ಸ್ಕ್ರೀನ್-ಶೇರಿಂಗ್ ಆಪ್‌ಗಳನ್ನು ಇನ್‌ಸ್ಟಾಲ್ ಮಾಡಬೇಡಿ.",
        "ಕುಟುಂಬದವರಿಗೆ ಕರೆ ಮಾಡಿ ಅಥವಾ ನಿಮ್ಮ ಬ್ಯಾಂಕ್ ಕಾರ್ಡ್‌ನಲ್ಲಿರುವ ಅಧಿಕೃತ ಸಂಖ್ಯೆಗೆ ಕರೆ ಮಾಡಿ.",
      ],
      verifyTitle: "ಸ್ವತಂತ್ರ ಪರಿಶೀಲನೆ",
      verifyPoints: [
        "ನಿಜವಾದ ಪೊಲೀಸರು ಫೋನ್ ಕರೆಯಲ್ಲಿ ಡಿಜಿಟಲ್ ಬಂಧನ ಅಥವಾ ಹಣ ಪಾವತಿ ಕೇಳುವುದಿಲ್ಲ.",
        "ನಿಜವಾದ ಬ್ಯಾಂಕುಗಳು KYC ಗಾಗಿ OTP ಅಥವಾ ರಿಮೋಟ್ ಆಕ್ಸೆಸ್ ಕೇಳುವುದಿಲ್ಲ.",
      ],
      helplineTitle: "ಭಾರತದಲ್ಲಿ ಹಣಕಾಸು ಸೈಬರ್ ವಂಚನೆ ದೂರು",
      helplineBody:
        "ಹಣ ಕಡಿತಗೊಂಡಿದ್ದರೆ ಅಥವಾ ಬ್ಯಾಂಕ್ ವಿವರ ಹಂಚಿಕೊಂಡಿದ್ದರೆ ತಕ್ಷಣ ರಾಷ್ಟ್ರೀಯ ಸೈಬರ್ ಸಹಾಯವಾಣಿಗೆ ಕರೆ ಮಾಡಿ.",
      helplineNumber: "1930",
      portalLabel: "ರಾಷ್ಟ್ರೀಯ ಸೈಬರ್ ಕ್ರೈಮ್ ವರದಿ ಪೋರ್ಟಲ್ (cybercrime.gov.in)",
      disclaimer: "ಕವಚ್ ಮಾರ್ಗದರ್ಶನ ಮಾತ್ರ ನೀಡುತ್ತದೆ ಮತ್ತು ನಿಮ್ಮ ಪರವಾಗಿ ದೂರು ದಾಖಲಿಸುವುದಿಲ್ಲ.",
    },
    states: {
      not_listening: "ಆಲಿಸುತ್ತಿಲ್ಲ",
      requesting_permission: "ಮೈಕ್ರೋಫೋನ್ ಅನುಮತಿ ಕೇಳಲಾಗುತ್ತಿದೆ",
      listening: "ಆಲಿಸುತ್ತಿದೆ",
      processing: "ವಿಶ್ಲೇಷಿಸಲಾಗುತ್ತಿದೆ",
      paused: "ವಿರಾಮಗೊಂಡಿದೆ",
      stopped: "ನಿಲ್ಲಿಸಲಾಗಿದೆ",
    },
    riskLevels: {
      low: "ಕಡಿಮೆ",
      medium: "ಮಧ್ಯಮ",
      high: "ಹೆಚ್ಚು",
      unable_to_assess: "ಮೌಲ್ಯಮಾಪನ ಸಾಧ್ಯವಿಲ್ಲ",
    },
    signals: {
      otp_request: "OTP / PIN / ಪಾಸ್‌ವರ್ಡ್ ವಿನಂತಿ",
      money_transfer: "ಹಣ / UPI ಪಾವತಿ ಒತ್ತಡ",
      remote_access: "ರಿಮೋಟ್-ಆಕ್ಸೆಸ್ ಆಪ್ ಸೂಚನೆ",
      threat: "ಬೆದರಿಕೆ / ಭಯ ಹುಟ್ಟಿಸುವುದು",
      impersonation: "ಅಧಿಕಾರಿ ಸೋಗು ಹಾಕುವುದು",
      secrecy: "ರಹಸ್ಯವಾಗಿಡುವ ಒತ್ತಡ",
    },
    uncertainty: {
      low_transcription_confidence: "ಧ್ವನಿ ಗುರುತಿಸುವಿಕೆ ಸ್ಪಷ್ಟವಾಗಿರದ ಕಾರಣ ಸುರಕ್ಷಿತ ನಿರ್ಧಾರ ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.",
      insufficient_audio: "ಸಂದರ್ಭ ಪರಿಶೀಲಿಸಲು ಧ್ವನಿ ತುಂಬಾ ಚಿಕ್ಕದಾಗಿತ್ತು.",
      unsupported_language: "ಆಯ್ಕೆಮಾಡಿದ ಭಾಷೆಗೆ ಬೆಂಬಲವಿಲ್ಲ.",
      analysis_failed: "ವಿಶ್ಲೇಷಣೆ ಸೇವೆ ವಿಫಲವಾಗಿದೆ ಅಥವಾ ಸಮಯ ಮೀರಿದೆ.",
      empty_transcript: "ಯಾವುದೇ ಸ್ಪಷ್ಟ ಮಾತು ಪತ್ತೆಯಾಗಲಿಲ್ಲ.",
    },
  },
};
