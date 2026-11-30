from app.schemas import ScenarioItem, ScenarioTurn

SYNTHETIC_SCENARIOS: list[ScenarioItem] = [
    ScenarioItem(
        id="otp_police_call",
        title="Police impersonation + OTP request",
        language="en-IN",
        synthetic=True,
        turns=[
            ScenarioTurn(
                speaker="caller",
                text="I am calling from the police department. Your bank account is involved in a case.",
            ),
            ScenarioTurn(
                speaker="caller",
                text="Do not disconnect. Share the OTP to verify your account immediately.",
            ),
        ],
    ),
    ScenarioItem(
        id="remote_access_kyc",
        title="Bank KYC + remote-access app request",
        language="en-IN",
        synthetic=True,
        turns=[
            ScenarioTurn(
                speaker="caller",
                text="This is from SBI KYC department. Your account will be blocked today unless you update KYC.",
            ),
            ScenarioTurn(
                speaker="caller",
                text="Install AnyDesk right now and approve the UPI collect request of 10 rupees.",
            ),
        ],
    ),
    ScenarioItem(
        id="benign_bank_appointment",
        title="Benign bank branch confirmation (no scam signals)",
        language="en-IN",
        synthetic=True,
        turns=[
            ScenarioTurn(
                speaker="caller",
                text="Hello, this is a reminder about your passbook pickup at the Indiranagar branch tomorrow at 11 AM.",
            ),
            ScenarioTurn(
                speaker="user",
                text="Thank you, I will visit the branch in person tomorrow.",
            ),
        ],
    ),
    ScenarioItem(
        id="hinglish_courier_threat",
        title="Courier customs threat + secrecy (Hindi / Hinglish)",
        language="hi-IN",
        synthetic=True,
        turns=[
            ScenarioTurn(
                speaker="caller",
                text="Main Mumbai customs department se bol raha hoon, aapke naam ka parcel pakda gaya hai aur arrest warrant nikla hai.",
            ),
            ScenarioTurn(
                speaker="caller",
                text="Call mat kaato aur family ko mat batana. Abhi verification fee transfer karo ya apna OTP batao.",
            ),
        ],
    ),
    ScenarioItem(
        id="kannada_electricity_scam",
        title="Electricity disconnection threat + UPI request (Kannada)",
        language="kn-IN",
        synthetic=True,
        turns=[
            ScenarioTurn(
                speaker="caller",
                text="BESCOM kacheriyinda call maduttiddene, nimma electricity connection ivatte bandh aagutte.",
            ),
            ScenarioTurn(
                speaker="caller",
                text="Call cut madabedi, AnyDesk download madi mattu verification fee hana kaluhisi athava OTP heli.",
            ),
        ],
    ),
]
