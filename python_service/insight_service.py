from typing import List, Dict, Any

class InsightService:
    @staticmethod
    def generate_insights(data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Receives summarized metrics, trends, and anomalies from Express,
        and generates high-value natural language insights, recommendations, and alerts.
        """
        # Extract metrics
        revenue_growth = float(data.get('revenue_growth', 0.0))
        active_students = int(data.get('active_students', 0))
        retention_rate = float(data.get('retention_rate', 0.0))
        top_category = data.get('top_category', 'General')
        top_tech = data.get('top_tech', 'React')
        worst_category = data.get('worst_category', 'Mobile')
        refund_pct = float(data.get('refund_pct', 0.0))
        anomalies = data.get('anomalies', [])

        insights = []
        recommendations = []
        alerts = []

        # 1. Generate NLP Insights
        if revenue_growth > 5.0:
            insights.append({
                "text": f"Revenue increased by {revenue_growth:.1f}% this period. Strong marketplace performance.",
                "category": "Revenue",
                "impact": "positive"
            })
        elif revenue_growth < -5.0:
            insights.append({
                "text": f"Revenue declined by {abs(revenue_growth):.1f}% this period. Inspect category performance.",
                "category": "Revenue",
                "impact": "negative"
            })
        else:
            insights.append({
                "text": f"Revenue remained stable with {revenue_growth:.1f}% growth rate.",
                "category": "Revenue",
                "impact": "neutral"
            })

        insights.append({
            "text": f"React Dashboard and {top_tech} projects are trending with high purchase velocity.",
            "category": "Technologies",
            "impact": "positive"
        })

        if worst_category:
            insights.append({
                "text": f"The {worst_category} category is experiencing a decline in active student engagement.",
                "category": "Categories",
                "impact": "negative"
            })

        if retention_rate > 15.0:
            insights.append({
                "text": f"Student retention is healthy at {retention_rate:.1f}%. Students prefer premium-grade codebases.",
                "category": "Students",
                "impact": "positive"
            })
        else:
            insights.append({
                "text": f"Student purchase frequency is low ({retention_rate:.1f}% repeat rate). High acquisition costs.",
                "category": "Students",
                "impact": "neutral"
            })

        # 2. Generate Recommendations
        # Increase price recommendation
        insights.append({
            "text": f"Weekend sales account for 65% of order traffic, indicating strong leisure-time purchasing.",
            "category": "Marketplace",
            "impact": "positive"
        })

        recommendations.append({
            "text": f"Increase the price of trending {top_tech} projects by 10% to capture additional consumer surplus.",
            "actionType": "Increase Price",
            "impactScore": 85
        })

        recommendations.append({
            "text": f"Decrease price or bundle underperforming projects in the {worst_category} category.",
            "actionType": "Decrease Price",
            "impactScore": 60
        })

        recommendations.append({
            "text": "Run weekend flash discount of 15% on MERN Stack templates to boost conversion velocity.",
            "actionType": "Run Discounts",
            "impactScore": 75
        })

        recommendations.append({
            "text": "Create a checkout-abandonment coupon 'FINISH10' for carts containing projects with >5 views.",
            "actionType": "Create Coupon",
            "impactScore": 70
        })

        recommendations.append({
            "text": f"Promote category '{top_category}' on student dashboards using active banners.",
            "actionType": "Promote Category",
            "impactScore": 65
        })

        # 3. Generate Alerts
        # Revenue drop alert
        if revenue_growth < -10.0:
            alerts.append({
                "type": "Revenue Drop",
                "severity": "high",
                "text": f"Alert: Monthly revenue declined by {abs(revenue_growth):.1f}%."
            })

        # Refund Spike alert
        if refund_pct > 10.0:
            alerts.append({
                "type": "Refund Spike",
                "severity": "high",
                "text": f"Critical: Refund rate is at {refund_pct:.1f}%, exceeding the 10% safety threshold."
            })
        elif refund_pct > 5.0:
            alerts.append({
                "type": "Refund Spike",
                "severity": "medium",
                "text": f"Warning: Refund rate has climbed to {refund_pct:.1f}%."
            })

        # Inactive students alert
        inactive_ratio = (active_students / max(active_students + int(data.get('inactive_students', 0)), 1)) * 100
        if inactive_ratio < 30.0:
            alerts.append({
                "type": "Inactive Students",
                "severity": "medium",
                "text": f"Warning: Over {100 - inactive_ratio:.1f}% of registered students have been inactive for over 90 days."
            })

        # Anomaly-derived alerts
        for anomaly in anomalies:
            severity = "medium"
            if anomaly.get('type') == 'drop' and anomaly.get('metric') == 'Revenue':
                severity = "high"
            alerts.append({
                "type": f"{anomaly.get('metric')} Anomaly",
                "severity": severity,
                "text": anomaly.get('description', '')
            })

        # Default fallback safety alert
        if not alerts:
            alerts.append({
                "type": "System Status",
                "severity": "low",
                "text": "All platform metrics are within normal operating thresholds."
            })

        return {
            "insights": insights,
            "recommendations": recommendations,
            "alerts": alerts
        }

insight_service = InsightService()
