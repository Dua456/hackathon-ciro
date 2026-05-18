from typing import Dict, Any
from services.gemini_service import gemini_service
from utils.helpers import logger

class StakeholderNotifierAgent:
    def __init__(self):
        logger.info("Stakeholder Notifier Agent initialized.")

    async def generate_notifications(self, crisis_info: Dict[str, Any]) -> Dict[str, Any]:
        """
        Drafts custom notification templates for municipal, public, and medical emergency entities
        in English and Urdu. Calls Gemini, utilizing localization fallback dictionaries upon error.
        """
        c_type = crisis_info.get("crisis_type", "POWER_OUTAGE")
        severity = crisis_info.get("severity", 5.0)
        location = crisis_info.get("location", "Saddar")
        
        # 1. Setup deterministic fallback messages
        fallback = self._get_fallback_notifications(c_type, severity, location)
        
        # 2. Query Gemini API
        notifications = await gemini_service.generate_stakeholder_notifications(crisis_info, fallback)
        
        return notifications

    def _get_fallback_notifications(self, crisis_type: str, severity: float, location: str) -> Dict[str, Any]:
        """
        Delivers pre-translated bilingual notifications mapped to crisis categories.
        """
        # We will return the 7 stakeholders
        if crisis_type == "FLOOD":
            return {
                "PUBLIC": {
                    "channel": "SMS",
                    "urgency": "HIGH",
                    "en": f"CRITICAL: Severe flooding in {location}. Avoid ground levels and University Road. Cooperate with rescue teams.",
                    "ur": f"شديد الرٹ: {location} میں شدید سیلاب۔ گراؤنڈ فلورز اور یونیورسٹی روڈ سے دور رہیں۔ ریسکیو ٹیموں سے تعاون کریں۔",
                    "action_required": "Seek higher ground immediately. Avoid traveling."
                },
                "EMERGENCY_SERVICES": {
                    "channel": "Radio",
                    "urgency": "CRITICAL",
                    "en": f"ALERT: Dispatching boats and rescue teams to {location}. Coordinates flagged. High risk of submerged electric cables.",
                    "ur": f"الرٹ: {location} میں کشتیاں اور ریسکیو ٹیمیں روانہ۔ بجلی کے ننگے تاروں کا شدید خطرہ۔",
                    "action_required": "Begin evacuation operations. Coordinate with K-Electric for grid isolation."
                },
                "HOSPITALS": {
                    "channel": "Push",
                    "urgency": "HIGH",
                    "en": "Prepare triage for waterborne pathogens and trauma patients. Heavy casualties expected from Gulshan zone.",
                    "ur": "سیلاب کے مریضوں اور زخمیوں کے لیے ہسپتال الرٹ۔ ہنگامی طبی امداد تیار رکھیں۔",
                    "action_required": "Activate trauma ward level 2. Mobilize emergency standby physicians."
                },
                "UTILITY_COMPANIES": {
                    "channel": "Email",
                    "urgency": "CRITICAL",
                    "en": f"ACTION REQUIRED: Isolate power grids in {location} Block 13D to prevent electrocution due to standing water.",
                    "ur": f"فوری ضرورت: {location} میں کرنٹ لگنے سے بچنے کے لیے بجلی کے گرڈ بند کریں۔",
                    "action_required": "De-energize flooded distribution transformers immediately."
                },
                "TRANSPORT_AUTHORITY": {
                    "channel": "SMS",
                    "urgency": "HIGH",
                    "en": f"TRAFFIC DIVERSION: University road completely closed near {location}. Route all traffic through alternate bypass.",
                    "ur": f"ٹریفک الرٹ: {location} کے قریب یونیورسٹی روڈ بند۔ ٹریفک کو متبادل راستوں پر موڑ دیں۔",
                    "action_required": "Publish road block banners. Divert public transit buses."
                },
                "MEDIA": {
                    "channel": "Email",
                    "urgency": "MEDIUM",
                    "en": f"OFFICIAL PRESS: Severe flooding in {location} being addressed. Relief shelters established at Civic Centre.",
                    "ur": f"پریس ریلیز: {location} میں سیلاب کی صورتحال قابو میں لانے کے اقدامات جاری۔ ریلیف سینٹر قائم۔",
                    "action_required": "Broadcast verified emergency helpline: 1299."
                },
                "COMMAND_CENTER": {
                    "channel": "Push",
                    "urgency": "CRITICAL",
                    "en": f"SYSTEM STATUS: Multi-agent pipeline resolved priority score for {location} at {(severity*0.8):.1f}. Monitoring live metrics.",
                    "ur": f"کنٹرول سینٹر: {location} میں بحرانی صورتحال کی نگرانی جاری۔ سسٹم الرٹ متحرک۔",
                    "action_required": "Monitor resource allocations. Track dispatch logs."
                }
            }
        elif crisis_type == "HEATWAVE":
            return {
                "PUBLIC": {
                    "channel": "SMS",
                    "urgency": "CRITICAL",
                    "en": f"HEATWAVE WARNING: Temperature in {location} has reached 44C. Stay indoors. Drink water with ORS.",
                    "ur": f"شديد گرمی کی لہر: {location} میں درجہ حرارت 44 ڈگری تک پہنچ گیا۔ بلا ضرورت گھر سے باہر نہ نکلیں اور زیادہ پانی پیئیں۔",
                    "action_required": "Avoid direct sunlight between 11 AM and 4 PM. Keep hydration levels high."
                },
                "EMERGENCY_SERVICES": {
                    "channel": "Radio",
                    "urgency": "HIGH",
                    "en": f"ALERT: High volume heatstroke calls in {location}. Deploying mobile hydration vans and paramedic triage tents.",
                    "ur": f"ہنگامی الرٹ: {location} میں ہیٹ سٹروک کے بے شمار کیسز۔ پیرامیڈکس اور پینے کے پانی کی گاڑیاں روانہ۔",
                    "action_required": "Establish emergency medical camps. Dispatch tankers to set up mist systems."
                },
                "HOSPITALS": {
                    "channel": "Push",
                    "urgency": "CRITICAL",
                    "en": "CRITICAL WARD PRESSURE: Severe heatstroke influx. Prepare ice baths, saline solution drip, and backup generators.",
                    "ur": "ہسپتال الرٹ: ہیٹ سٹروک کے مریضوں کا شدید دباؤ۔ برف کے حمام اور ڈرپس تیار رکھیں۔",
                    "action_required": "Reserve intensive care beds. Activate cooling stations."
                },
                "UTILITY_COMPANIES": {
                    "channel": "Email",
                    "urgency": "HIGH",
                    "en": "GRID LOAD REDUCTION: Minimize scheduled load shedding in Lyari district to keep fans and cooling running.",
                    "ur": "بجلی فراہمی: ہیٹ ویو کے پیش نظر لیاری میں لوڈ شیڈنگ فوری ختم کی جائے۔",
                    "action_required": "Prioritize electricity supply to hospitals and cooling centers."
                },
                "TRANSPORT_AUTHORITY": {
                    "channel": "SMS",
                    "urgency": "MEDIUM",
                    "en": "PUBLIC ANNOUNCEMENT: Provide water stations at all major bus terminals in Karachi.",
                    "ur": "ٹریفک الرٹ: تمام بڑے بس ٹرمینلز پر ٹھنڈے پانی کی سبیلیں قائم کریں۔",
                    "action_required": "Equip all transit staff with basic ORS kits."
                },
                "MEDIA": {
                    "channel": "Email",
                    "urgency": "HIGH",
                    "en": "HEALTH BULLETINS: Broadcast symptoms of heatstroke (dizziness, rapid pulse) and locations of city cooling shelters.",
                    "ur": "عوامی آگاہی: ہیٹ سٹروک کی علامات اور امدادی کیمپوں کے پتے نشر کریں۔",
                    "action_required": "Run frequent visual alerts outlining dehydration risks."
                },
                "COMMAND_CENTER": {
                    "channel": "Push",
                    "urgency": "HIGH",
                    "en": f"DECISION LOG: Resources prioritized for {location} heat wave emergency. Priority score: {(severity*0.8):.1f}.",
                    "ur": f"فیصلہ لاگ: {location} میں شدید گرمی کے پیش نظر وسائل مختص کر دیے گئے۔",
                    "action_required": "Track water tanker delivery schedules and ice block inventories."
                }
            }
        else: # Default POWER_OUTAGE or other
            return {
                "PUBLIC": {
                    "channel": "SMS",
                    "urgency": "MEDIUM",
                    "en": f"POWER UPDATE: Temporary outage in {location}. Grid restoration under progress. Keep battery backups active.",
                    "ur": f"بجلی الرٹ: {location} میں عارضی بجلی بند۔ مرمت کا کام جاری ہے۔ فون چارج رکھیں۔",
                    "action_required": "Keep emergency lighting ready. Report sparks to K-Electric."
                },
                "EMERGENCY_SERVICES": {
                    "channel": "Radio",
                    "urgency": "MEDIUM",
                    "en": f"PATROL INCREASE: Traffic signals offline in {location}. Deploy traffic police to major intersections.",
                    "ur": f"گشت میں اضافہ: {location} میں سگنل بند۔ حادثات سے بچنے کے لیے ٹریفک اہلکار تعینات کریں۔",
                    "action_required": "Manual traffic control at key roundabouts to prevent gridlocks."
                },
                "HOSPITALS": {
                    "channel": "Push",
                    "urgency": "HIGH",
                    "en": f"OUTAGE ALERT: Outage affecting {location}. Switch to fuel backup generators immediately.",
                    "ur": f"ہسپتال الرٹ: بجلی کی بندش۔ فوری طور پر جنریٹر آن کریں۔",
                    "action_required": "Verify fuel levels of backup generator systems. Safeguard life support grids."
                },
                "UTILITY_COMPANIES": {
                    "channel": "Email",
                    "urgency": "CRITICAL",
                    "en": f"GRID FAILURE: Sub-station trip reported at {location}. Dispatch maintenance engineers.",
                    "ur": f"تکنیکی خرابی: {location} میں سب اسٹیشن ٹرپ کر گیا۔ انجینئرز روانہ کریں۔",
                    "action_required": "Locate fuse failures and restore distribution feeder lines."
                },
                "TRANSPORT_AUTHORITY": {
                    "channel": "SMS",
                    "urgency": "MEDIUM",
                    "en": f"SIGNAL WARNING: Major intersection signals offline in {location}. Drive slowly.",
                    "ur": f"ٹریفک سگنل خراب: {location} کے چوراہوں پر سگنل بند۔ گاڑی آہستہ چلائیں۔",
                    "action_required": "Display dynamic message signs warning drivers."
                },
                "MEDIA": {
                    "channel": "Email",
                    "urgency": "LOW",
                    "en": f"PRESS UPDATE: Scheduled grid repair in progress in {location}. Power expected back in 4 hours.",
                    "ur": f"بجلی بحالی: {location} میں مرمتی کام جاری۔ چار گھنٹے میں بجلی بحال ہو جائے گی۔",
                    "action_required": "Inform public on restoration timelines."
                },
                "COMMAND_CENTER": {
                    "channel": "Push",
                    "urgency": "MEDIUM",
                    "en": f"SYSTEM AUDIT: Power outage tracked in {location}. Deploying backup generators to emergency services.",
                    "ur": f"سسٹم لاگ: {location} میں بجلی کی بندش ریکارڈ۔ مانیٹرنگ جاری۔",
                    "action_required": "Verify generator fuel reserves and municipal grid recovery times."
                }
            }

# Create singleton instance
stakeholder_notifier_agent = StakeholderNotifierAgent()
