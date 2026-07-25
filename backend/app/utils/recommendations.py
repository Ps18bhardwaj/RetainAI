def generate_retention_recommendation(customer_data: dict, churn_probability: float, risk_level: str) -> dict:
    monthly = float(customer_data.get("monthly_charges", customer_data.get("MonthlyCharges", 70.0)))
    contract = customer_data.get("contract", customer_data.get("Contract", "Month-to-month"))
    tickets = int(customer_data.get("support_tickets", 1))
    tenure = int(customer_data.get("tenure", 12))
    internet = customer_data.get("internet_service", customer_data.get("InternetService", "Fiber optic"))
    tech_support = customer_data.get("tech_support", customer_data.get("TechSupport", "No"))

    recommendations = []

    if risk_level in ["CRITICAL", "HIGH"]:
        if contract == "Month-to-month" and monthly > 70:
            recommendations.append({
                "action": "Offer 12-Month Annual Lock-in Discount (20% Off)",
                "expected_impact": "High (35% risk reduction)",
                "priority": "P1 - Urgent",
                "category": "Pricing & Contract",
                "estimated_retention_boost": "+28%",
                "details": "Customer is on high month-to-month rates. Transitioning them to an annual contract with a 20% discount secures MRR for 12 months."
            })
        
        if tickets >= 2 or tech_support == "No":
            recommendations.append({
                "action": "Assign Dedicated Technical Success Specialist & Free VIP Support",
                "expected_impact": "High (25% risk reduction)",
                "priority": "P1 - Urgent",
                "category": "Customer Support",
                "estimated_retention_boost": "+22%",
                "details": "Recent support volume indicates friction. Proactive outreach by senior support resolves open issues before churn trigger."
            })

        if internet == "Fiber optic" and monthly > 85:
            recommendations.append({
                "action": "Provide Free Service Tier Upgrade (Streaming/Security Bundle)",
                "expected_impact": "Medium (18% risk reduction)",
                "priority": "P2 - High",
                "category": "Product Value",
                "estimated_retention_boost": "+15%",
                "details": "Increase perceived value by bundling premium security and backup add-ons at zero incremental cost."
            })
            
    elif risk_level == "MEDIUM":
        if contract == "Month-to-month":
            recommendations.append({
                "action": "Send Automated Loyalty Rewards & Flexible Contract Upgrade Invitation",
                "expected_impact": "Medium (20% risk reduction)",
                "priority": "P2 - High",
                "category": "Loyalty",
                "estimated_retention_boost": "+18%",
                "details": "Engage customer with points-backed loyalty offer to build affinity prior to end of current billing cycle."
            })
        else:
            recommendations.append({
                "action": "Schedule Mid-Term Account Health Check & Satisfaction Survey",
                "expected_impact": "Medium (12% risk reduction)",
                "priority": "P3 - Standard",
                "category": "Engagement",
                "estimated_retention_boost": "+10%",
                "details": "Gather NPS score and identify unvoiced product challenges early."
            })

    else:
        recommendations.append({
            "action": "Enroll in Customer Advocacy & Referral Bonus Campaign",
            "expected_impact": "Low Churn Risk (Nurture)",
            "priority": "P4 - Low",
            "category": "Growth",
            "estimated_retention_boost": "+5%",
            "details": "Highly loyal customer. Encourage brand advocacy by offering referral credits for new customer introductions."
        })

    primary = recommendations[0]
    return {
        "primary_recommendation": primary["action"],
        "expected_impact": primary["expected_impact"],
        "priority": primary["priority"],
        "all_recommendations": recommendations
    }
