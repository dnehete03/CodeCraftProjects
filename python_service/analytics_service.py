import numpy as np
from typing import List, Dict, Any

class AnalyticsService:
    @staticmethod
    def calculate_retention(student_data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Processes student purchase behaviors to output retention metrics.
        - total_buyers: total distinct students who bought something
        - repeat_buyers: buyers with > 1 order
        - active_buyers: buyers with order in last 30 days
        - inactive_buyers: buyers with no order in last 90 days
        """
        total_students = float(student_data.get('total_students', 0))
        buyers = student_data.get('buyers', []) # Array of order counts per student
        active_count = float(student_data.get('active_count', 0))
        inactive_count = float(student_data.get('inactive_count', 0))

        total_buyers = len(buyers)
        repeat_buyers = sum(1 for count in buyers if count > 1)
        
        retention_rate = round((repeat_buyers / max(total_buyers, 1)) * 100, 2)
        purchase_frequency = round((sum(buyers) / max(total_buyers, 1)), 2) if total_buyers > 0 else 0.0

        return {
            "retention_rate": retention_rate,
            "purchase_frequency": purchase_frequency,
            "repeat_buyers": repeat_buyers,
            "active_students": active_count,
            "inactive_students": inactive_count,
            "returning_students": repeat_buyers
        }

    @staticmethod
    def process_funnel(funnel_data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Calculates conversion rates for the marketing/sales funnel:
        Visitor -> Project Views -> Wishlist -> Cart -> Checkout -> Purchase
        """
        visitors = float(funnel_data.get('visitors', 1000.0))
        views = float(funnel_data.get('views', 800.0))
        wishlist = float(funnel_data.get('wishlist', 400.0))
        cart = float(funnel_data.get('cart', 200.0))
        checkout = float(funnel_data.get('checkout', 100.0))
        purchase = float(funnel_data.get('purchase', 50.0))

        # Absolute Conversion Rates (relative to initial stage: visitors)
        view_conv = round((views / max(visitors, 1.0)) * 100, 2)
        wishlist_conv = round((wishlist / max(visitors, 1.0)) * 100, 2)
        cart_conv = round((cart / max(visitors, 1.0)) * 100, 2)
        checkout_conv = round((checkout / max(visitors, 1.0)) * 100, 2)
        purchase_conv = round((purchase / max(visitors, 1.0)) * 100, 2)

        # Stage-to-stage conversion rates
        stages = [
            {"stage": "Visitors", "value": visitors, "dropoff": 0.0, "conversion": 100.0},
            {"stage": "Project Views", "value": views, "dropoff": round(((visitors - views) / max(visitors, 1.0)) * 100, 2), "conversion": round((views / max(visitors, 1.0)) * 100, 2)},
            {"stage": "Wishlist", "value": wishlist, "dropoff": round(((views - wishlist) / max(views, 1.0)) * 100, 2), "conversion": round((wishlist / max(views, 1.0)) * 100, 2)},
            {"stage": "Cart", "value": cart, "dropoff": round(((wishlist - cart) / max(wishlist, 1.0)) * 100, 2), "conversion": round((cart / max(wishlist, 1.0)) * 100, 2)},
            {"stage": "Checkout", "value": checkout, "dropoff": round(((cart - checkout) / max(cart, 1.0)) * 100, 2), "conversion": round((checkout / max(cart, 1.0)) * 100, 2)},
            {"stage": "Purchase", "value": purchase, "dropoff": round(((checkout - purchase) / max(checkout, 1.0)) * 100, 2), "conversion": round((purchase / max(checkout, 1.0)) * 100, 2)}
        ]

        return {
            "overall_conversion_rate": purchase_conv,
            "stage_conversions": {
                "visitor_to_view": view_conv,
                "view_to_wishlist": round((wishlist / max(views, 1.0)) * 100, 2),
                "wishlist_to_cart": round((cart / max(wishlist, 1.0)) * 100, 2),
                "cart_to_checkout": round((checkout / max(cart, 1.0)) * 100, 2),
                "checkout_to_purchase": round((purchase / max(checkout, 1.0)) * 100, 2)
            },
            "stages": stages
        }

    @staticmethod
    def detect_anomalies(history_data: Dict[str, Any]) -> List[Dict[str, Any]]:
        """
        Runs z-score anomaly detection on historical metrics.
        - daily_revenue: List[float]
        - daily_orders: List[float]
        - daily_refunds: List[float]
        """
        anomalies = []

        def check_zscore(vals: List[float], label: str, min_len: int = 5):
            if len(vals) < min_len:
                return
            arr = np.array(vals)
            mean = np.mean(arr)
            std = np.std(arr)
            if std == 0:
                return
            
            # Check the most recent point (last index)
            last_val = vals[-1]
            z_score = (last_val - mean) / std

            # Z-score thresholds:
            # Drop (z_score < -2.0) or Spike (z_score > 2.0)
            if z_score < -2.0:
                anomalies.append({
                    "metric": label,
                    "type": "drop",
                    "value": last_val,
                    "mean": round(float(mean), 2),
                    "deviation": round(float(z_score), 2),
                    "description": f"Significant {label} drop detected (value: {last_val}, expected: {mean:.1f})."
                })
            elif z_score > 2.0:
                anomalies.append({
                    "metric": label,
                    "type": "spike",
                    "value": last_val,
                    "mean": round(float(mean), 2),
                    "deviation": round(float(z_score), 2),
                    "description": f"Significant {label} spike detected (value: {last_val}, expected: {mean:.1f})."
                })

        # Revenue anomalies
        rev_history = history_data.get('daily_revenue', [])
        check_zscore(rev_history, "Revenue")

        # Order anomalies
        orders_history = history_data.get('daily_orders', [])
        check_zscore(orders_history, "Orders")

        # Refund anomalies: Alert if daily refund rate is > 20%
        refunds_history = history_data.get('daily_refunds', [])
        if refunds_history and rev_history:
            last_refund = refunds_history[-1]
            last_rev = rev_history[-1]
            if last_refund > 0 and last_rev > 0:
                refund_pct = (last_refund / last_rev) * 100
                if refund_pct > 20.0:
                    anomalies.append({
                        "metric": "Refund Ratio",
                        "type": "spike",
                        "value": round(refund_pct, 1),
                        "description": f"Suspiciously high refund ratio of {refund_pct:.1f}% detected today."
                    })

        # Fake reviews check: alert if a project gets > 10 reviews in a single day
        daily_reviews = history_data.get('daily_reviews', 0)
        if daily_reviews > 10:
            anomalies.append({
                "metric": "Reviews",
                "type": "spike",
                "value": daily_reviews,
                "description": f"Abnormal volume of review submissions ({daily_reviews}) detected today."
            })

        # Abnormal purchase check: a single user placing > 3 orders in 1 day
        purchase_frequency_violations = history_data.get('user_abuse_count', 0)
        if purchase_frequency_violations > 0:
            anomalies.append({
                "metric": "Purchase Behavior",
                "type": "abuse",
                "value": purchase_frequency_violations,
                "description": f"Abnormal checkout frequencies: {purchase_frequency_violations} accounts placing multiple orders within a 24h window."
            })

        return anomalies

analytics_service = AnalyticsService()
