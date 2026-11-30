from app.schemas import RiskLevel, SignalType, UncertaintyReason

SIGNAL_EXPLANATIONS: dict[SignalType, dict[str, str]] = {
    "otp_request": {
        "en-IN": "Legitimate bank, police, or government staff should never ask you to share an OTP, PIN, CVV, or password.",
        "hi-IN": "असली बैंक, पुलिस या सरकारी अधिकारी कभी भी आपका OTP, PIN, CVV या पासवर्ड नहीं मांगते।",
        "kn-IN": "ನಿಜವಾದ ಬ್ಯಾಂಕ್, ಪೊಲೀಸ್ ಅಥವಾ ಸರ್ಕಾರಿ ಸಿಬ್ಬಂದಿ ಎಂದಿಗೂ ನಿಮ್ಮ OTP, PIN, CVV ಅಥವಾ ಪಾಸ್‌ವರ್ಡ್ ಕೇಳುವುದಿಲ್ಲ.",
    },
    "money_transfer": {
        "en-IN": "Requests for urgent transfers, verification fees, or approving a UPI collect request are common payment scams.",
        "hi-IN": "तुरंत पैसे भेजने, वेरिफिकेशन फीस देने या UPI रिक्वेस्ट मंजूर करने का दबाव अक्सर ठगी होता है।",
        "kn-IN": "ತಕ್ಷಣ ಹಣ ಕಳುಹಿಸಲು, ಪರಿಶೀಲನೆ ಶುಲ್ಕ ಪಾವತಿಸಲು ಅಥವಾ UPI ವಿನಂತಿ ಒಪ್ಪಿಕೊಳ್ಳಲು ಒತ್ತಾಯಿಸುವುದು ಸಾಮಾನ್ಯ ವಂಚನೆಯಾಗಿದೆ.",
    },
    "remote_access": {
        "en-IN": "Installing screen-sharing or remote-access apps lets a caller see your screen and control your phone.",
        "hi-IN": "स्क्रीन-शेयरिंग या रिमोट-एक्सेस ऐप इंस्टॉल करने से कॉलर आपकी स्क्रीन देख सकता है और फोन नियंत्रित कर सकता है।",
        "kn-IN": "ಸ್ಕ್ರೀನ್-ಶೇರಿಂಗ್ ಅಥವಾ ರಿಮೋಟ್-ಆಕ್ಸೆಸ್ ಆಪ್ ಇನ್‌ಸ್ಟಾಲ್ ಮಾಡುವುದರಿಂದ ಕರೆ ಮಾಡಿದವರು ನಿಮ್ಮ ಫೋನ್ ಮತ್ತು ಪರದೆಯನ್ನು ನಿಯಂತ್ರಿಸಬಹುದು.",
    },
    "threat": {
        "en-IN": "Threats of arrest, legal action, or immediate account blocking are used to create fear and stop you from thinking clearly.",
        "hi-IN": "गिरफ्तारी, कानूनी कार्रवाई या तुरंत खाता बंद होने की धमकी डर पैदा करके जल्दबाजी में गलती करवाने के लिए दी जाती है।",
        "kn-IN": "ಬಂಧನ, ಕಾನೂನು ಕ್ರಮ ಅಥವಾ ಖಾತೆ ತಕ್ಷಣ ಬ್ಲಾಕ್ ಆಗುವ ಬೆದರಿಕೆಗಳು ಭಯ ಹುಟ್ಟಿಸಿ ತಪ್ಪು ನಿರ್ಧಾರ ತೆಗೆದುಕೊಳ್ಳಲು ಬಳಸಲಾಗುತ್ತದೆ.",
    },
    "impersonation": {
        "en-IN": "Claiming to be from police, bank, courier, or government without verifiable proof is a common tactic to build pressure.",
        "hi-IN": "बिना जांच के पुलिस, बैंक, कूरियर या सरकारी विभाग से बोलने का दावा दबाव बनाने का आम तरीका है।",
        "kn-IN": "ಪೊಲೀಸ್, ಬ್ಯಾಂಕ್, ಕೊರಿಯರ್ ಅಥವಾ ಸರ್ಕಾರಿ ಕಚೇರಿಯಿಂದ ಕರೆ ಮಾಡುತ್ತಿದ್ದೇವೆ ಎಂದು ಹೇಳುವುದು ಒತ್ತಡ ಹೇರುವ ತಂತ್ರವಾಗಿದೆ.",
    },
    "secrecy": {
        "en-IN": "Telling you not to hang up, not to tell family, or to keep the call secret prevents you from getting trusted help.",
        "hi-IN": "फोन न काटने, परिवार को न बताने या बात गुप्त रखने का दबाव आपको सही सलाह लेने से रोकने की कोशिश है।",
        "kn-IN": "ಕರೆ ಕಟ್ ಮಾಡಬೇಡಿ ಅಥವಾ ಕುಟುಂಬದವರಿಗೆ ಹೇಳಬೇಡಿ ಎಂದು ಒತ್ತಾಯಿಸುವುದು ನಿಮಗೆ ಸಹಾಯ ಸಿಗದಂತೆ ತಡೆಯುವ ತಂತ್ರವಾಗಿದೆ.",
    },
}

RECOMMENDED_ACTIONS: dict[RiskLevel, dict[str, str]] = {
    "high": {
        "en-IN": "Do not share any OTP, PIN, or money. Disconnect the call and verify directly through an official helpline or trusted family member.",
        "hi-IN": "कोई भी OTP, PIN या पैसा साझा न करें। कॉल तुरंत काटें और आधिकारिक नंबर या परिवार से अलग से पुष्टि करें।",
        "kn-IN": "ಯಾವುದೇ OTP, PIN ಅಥವಾ ಹಣ ಹಂಚಿಕೊಳ್ಳಬೇಡಿ. ಕರೆ ಕಟ್ ಮಾಡಿ ಅಧಿಕೃತ ಸಂಖ್ಯೆ ಅಥವಾ ಕುಟುಂಬದವರ ಮೂಲಕ ಪರಿಶೀಲಿಸಿ.",
    },
    "medium": {
        "en-IN": "Pause before acting. Do not share personal or banking details, and verify the caller's claim independently.",
        "hi-IN": "कोई कदम उठाने से पहले रुकें। निजी या बैंक जानकारी न दें और स्वतंत्र रूप से जांच करें।",
        "kn-IN": "ಮುಂದುವರಿಯುವ ಮೊದಲು ನಿಲ್ಲಿಸಿ. ವೈಯಕ್ತಿಕ ಅಥವಾ ಬ್ಯಾಂಕ್ ವಿವರಗಳನ್ನು ಹಂಚಿಕೊಳ್ಳಬೇಡಿ ಮತ್ತು ಸ್ವತಂತ್ರವಾಗಿ ಪರಿಶೀಲಿಸಿ.",
    },
    "low": {
        "en-IN": "No known warning sign found in this conversation. Low risk does not mean safe, so never share secrets or rush payments.",
        "hi-IN": "इस बातचीत में कोई ज्ञात चेतावनी संकेत नहीं मिला। कम जोखिम का मतलब सुरक्षित होना नहीं है, इसलिए कभी भी गोपनीय जानकारी साझा न करें।",
        "kn-IN": "ಈ ಸಂಭಾಷಣೆಯಲ್ಲಿ ತಿಳಿದಿರುವ ಅಪಾಯದ ಸೂಚನೆ ಕಂಡುಬಂದಿಲ್ಲ. ಕಡಿಮೆ ಅಪಾಯ ಎಂದರೆ ಸುರಕ್ಷಿತ ಎಂದರ್ಥವಲ್ಲ, ಆದ್ದರಿಂದ ಗೌಪ್ಯ ಮಾಹಿತಿ ಹಂಚಿಕೊಳ್ಳಬೇಡಿ.",
    },
    "unable_to_assess": {
        "en-IN": "Unable to assess clearly right now. Stay cautious, do not share any OTP or money, and repeat clearly or end the call to verify.",
        "hi-IN": "अभी स्पष्ट आकलन नहीं हो सका। सावधान रहें, OTP या पैसा न दें, और स्पष्ट रूप से दोहराएं या कॉल काटकर जांच करें।",
        "kn-IN": "ಈಗ ಸ್ಪಷ್ಟವಾಗಿ ಮೌಲ್ಯಮಾಪನ ಮಾಡಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ಎಚ್ಚರದಿಂದಿರಿ, OTP ಅಥವಾ ಹಣ ನೀಡಬೇಡಿ ಮತ್ತು ಸ್ಪಷ್ಟವಾಗಿ ಪುನರಾವರ್ತಿಸಿ ಅಥವಾ ಕರೆ ಕಟ್ ಮಾಡಿ.",
    },
}

UNCERTAINTY_MESSAGES: dict[UncertaintyReason, dict[str, str]] = {
    "low_transcription_confidence": {
        "en-IN": "Speech recognition confidence was too low. Please confirm what the caller said before acting.",
        "hi-IN": "आवाज स्पष्ट रूप से समझ नहीं आई। कृपया कॉलर की बात की पुष्टि करें।",
        "kn-IN": "ಧ್ವನಿ ಗುರುತಿಸುವಿಕೆ ಸ್ಪಷ್ಟವಾಗಿರಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಕರೆ ಮಾಡಿದವರು ಏನು ಹೇಳಿದರು ಎಂಬುದನ್ನು ದೃಢಪಡಿಸಿ.",
    },
    "insufficient_audio": {
        "en-IN": "The speech segment was too short to assess context reliably.",
        "hi-IN": "सही जांच के लिए आवाज बहुत छोटी थी।",
        "kn-IN": "ಸಂದರ್ಭವನ್ನು ಪರಿಶೀಲಿಸಲು ಧ್ವನಿ ತುಂಬಾ ಚಿಕ್ಕದಾಗಿತ್ತು.",
    },
    "unsupported_language": {
        "en-IN": "This language is not yet supported. Please choose English (India), Hindi, or Kannada.",
        "hi-IN": "यह भाषा अभी समर्थित नहीं है। कृपया अंग्रेजी, हिंदी या कन्नड़ चुनें।",
        "kn-IN": "ಈ ಭಾಷೆಗೆ ಇನ್ನೂ ಬೆಂಬಲವಿಲ್ಲ. ದಯವಿಟ್ಟು ಇಂಗ್ಲಿಷ್, ಹಿಂದಿ ಅಥವಾ ಕನ್ನಡ ಆಯ್ಕೆಮಾಡಿ.",
    },
    "analysis_failed": {
        "en-IN": "Live analysis failed or timed out. Do not treat this as safe; verify independently.",
        "hi-IN": "विश्लेषण पूरा नहीं हो सका। इसे सुरक्षित न मानें और अलग से पुष्टि करें।",
        "kn-IN": "ವಿಶ್ಲೇಷಣೆ ವಿಫಲವಾಗಿದೆ. ಇದನ್ನು ಸುರಕ್ಷಿತ ಎಂದು ಭಾವಿಸಬೇಡಿ ಮತ್ತು ಸ್ವತಂತ್ರವಾಗಿ ಪರಿಶೀಲಿಸಿ.",
    },
    "empty_transcript": {
        "en-IN": "No speech text was detected to analyze.",
        "hi-IN": "विश्लेषण के लिए कोई स्पष्ट वाक्य नहीं मिला।",
        "kn-IN": "ವಿಶ್ಲೇಷಣೆಗೆ ಯಾವುದೇ ಮಾತು ಪತ್ತೆಯಾಗಲಿಲ್ಲ.",
    },
}

CONFIRMATION_PROMPTS: dict[SignalType, dict[str, str]] = {
    "otp_request": {
        "en-IN": "Did the caller ask you to share an OTP, PIN, or password?",
        "hi-IN": "क्या कॉलर ने आपसे OTP, PIN या पासवर्ड बताने को कहा?",
        "kn-IN": "ಕರೆ ಮಾಡಿದವರು ನಿಮ್ಮ OTP, PIN ಅಥವಾ ಪಾಸ್‌ವರ್ಡ್ ಕೇಳಿದ್ದಾರೆಯೇ?",
    },
    "money_transfer": {
        "en-IN": "Did the caller ask you to send money or approve a UPI payment?",
        "hi-IN": "क्या कॉलर ने आपसे पैसे भेजने या UPI भुगतान मंजूर करने को कहा?",
        "kn-IN": "ಕರೆ ಮಾಡಿದವರು ಹಣ ಕಳುಹಿಸಲು ಅಥವಾ UPI ಪಾವತಿ ಒಪ್ಪಿಕೊಳ್ಳಲು ಕೇಳಿದ್ದಾರೆಯೇ?",
    },
    "remote_access": {
        "en-IN": "Did the caller ask you to install a screen-sharing or remote-control app?",
        "hi-IN": "क्या कॉलर ने आपसे कोई रिमोट-एक्सेस या स्क्रीन-शेयरिंग ऐप डाउनलोड करने को कहा?",
        "kn-IN": "ಕರೆ ಮಾಡಿದವರು ಸ್ಕ್ರೀನ್-ಶೇರಿಂಗ್ ಅಥವಾ ರಿಮೋಟ್ ಆಪ್ ಇನ್‌ಸ್ಟಾಲ್ ಮಾಡಲು ಕೇಳಿದ್ದಾರೆಯೇ?",
    },
}


def pick_lang(table: dict[str, str], language: str) -> str:
    return table.get(language) or table["en-IN"]
