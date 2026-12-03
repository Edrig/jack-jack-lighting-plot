# Script de surface de contrôle « PlanFeu » pour Ableton Live 11 :
# relie Live à la page setlist du plan feu (mode concert), en local, sans MIDI ni programme externe.
from .PlanFeu import PlanFeu


def create_instance(c_instance):
    return PlanFeu(c_instance)
