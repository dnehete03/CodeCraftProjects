from typing import List, Dict, Any

class ReportService:
    @staticmethod
    def generate_report_summary(data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Synthesizes historical sales, forecasts, and conversions to construct
        a high-level Executive Report Summary.
        """
        revenue = float(data.get('total_revenue', 0.0))
        orders = int(data.get('total_orders', 0))
        forecast = data.get('forecast', {})
        anomalies = data.get('anomalies', [])
        conversion_rate = float(data.get('conversion_rate', 0.0))
        refund_rate = float(data.get('refund_rate', 0.0))

        highlights = []
        risks = []
        opportunities = []
        action_items = []

        # 1. Highlights
        highlights.append(f"Cumulative platform revenue stands at ₹{revenue:,.2f} over {orders} successful transactions.")
        if conversion_rate > 3.0:
            highlights.append(f"Conversion rate is performing above benchmark at {conversion_rate:.2f}%.")
        else:
            highlights.append(f"Marketplace visitor-to-purchaser conversion is stable at {conversion_rate:.2f}%.")

        next_month_forecast = forecast.get('next_month', 0.0)
        if next_month_forecast > 0:
            highlights.append(f"Next month revenue is forecasted to hit ₹{next_month_forecast:,.2f} based on current sales trend.")

        # 2. Risks
        if refund_rate > 8.0:
            risks.append(f"Elevated refund rate of {refund_rate:.1f}% represents revenue leakages. Focus on codebase source verifications.")
        if any(a.get('type') == 'drop' for a in anomalies):
            risks.append("Recent statistical daily revenue drops detected. Monitor platform checkout gateway uptime.")
        if not risks:
            risks.append("No critical risk items identified. Maintain baseline student engagement campaigns.")

        # 3. Opportunities
        opportunities.append("Launch project categories around specialized technologies like Blockchain and IoT to capture premium student traffic.")
        opportunities.append("Configure email follow-ups for checkout-abandoned carts to recapture up to 15% of lost revenue.")
        opportunities.append("Introduce course-bundled discounts (e.g. MERN stack project + Flutter mobile app) for a 1.5x average order value boost.")

        # 4. Action Items
        action_items.append("Audit payment gateway failure rates to address transaction drops during checkout.")
        action_items.append("Create promotional coupons targeting inactive students who registered over 90 days ago.")
        action_items.append("Promote trending React projects on landing page headers.")

        return {
            "highlights": highlights,
            "risks": risks,
            "opportunities": opportunities,
            "actionItems": action_items
        }

report_service = ReportService()
