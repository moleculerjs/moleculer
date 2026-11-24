const Validators = require("../../../src/validators");

describe("Test resolveValidator", () => {
	/**
	 * A validator is resolved per action, then per service, then from the broker.
	 * The override is a validator class, so the middleware it exposes is what
	 * the caller gets.
	 */
	class ActionValidator {
		middleware() {
			return { name: "action" };
		}
	}

	class ServiceValidator {
		middleware() {
			return { name: "service" };
		}
	}

	class BrokerValidator {
		middleware() {
			return { name: "broker" };
		}
	}

	const broker = { validator: new BrokerValidator() };

	it("should resolve the broker validator when the action has none", () => {
		const resolved = Validators.resolveValidator({}, broker);
		expect(resolved.name).toBe("broker");
	});

	it("should resolve the service validator when the action has none", () => {
		const resolved = Validators.resolveValidator(
			{ service: { validator: new ServiceValidator() } },
			broker
		);
		expect(resolved.name).toBe("service");
	});

	it("should prefer the action validator over the service one", () => {
		const resolved = Validators.resolveValidator(
			{ validator: new ActionValidator(), service: { validator: new ServiceValidator() } },
			broker
		);
		expect(resolved.name).toBe("action");
	});

	it("should fall back to the service validator when the action validator has no middleware", () => {
		const resolved = Validators.resolveValidator(
			{ validator: {}, service: { validator: new ServiceValidator() } },
			broker
		);
		expect(resolved.name).toBe("service");
	});

	it("should return null when there is no validator anywhere", () => {
		expect(Validators.resolveValidator({}, {})).toBeNull();
	});
});
