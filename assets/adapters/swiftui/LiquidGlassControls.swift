#if os(iOS) || os(macOS)
import SwiftUI

/// Apply once to an existing group of controls after its layout and padding.
/// Keep the host's buttons, labels, state and accessibility actions intact.
enum GlassUIFinish: Equatable {
    case regular
    case clear
}

@available(iOS 15.0, macOS 12.0, *)
private struct GlassUIControls<S: Shape>: ViewModifier {
    let finish: GlassUIFinish
    let shape: S

    @Environment(\.accessibilityReduceTransparency) private var reduceTransparency
    @Environment(\.colorSchemeContrast) private var contrast
    @Environment(\.colorScheme) private var scheme

    @ViewBuilder
    func body(content: Content) -> some View {
        if reduceTransparency || contrast == .increased {
            content
                .foregroundStyle(.primary)
                .background(scheme == .dark ? Color.black : Color.white, in: shape)
                .overlay(shape.stroke(Color.primary, lineWidth: 1).allowsHitTesting(false))
        } else {
            #if compiler(>=6.2)
            if #available(iOS 26.0, macOS 26.0, *) {
                content.glassEffect(finish == .clear ? Glass.clear : Glass.regular, in: shape)
            } else {
                content.background(.thinMaterial, in: shape)
            }
            #else
            content.background(.thinMaterial, in: shape)
            #endif
        }
    }
}

@available(iOS 15.0, macOS 12.0, *)
extension View {
    /// Use .clear only when the underlying media provides reliable contrast.
    func glassUIControls<S: Shape>(_ finish: GlassUIFinish = .regular, in shape: S) -> some View {
        modifier(GlassUIControls(finish: finish, shape: shape))
    }
}
#endif
